import fs from 'node:fs'
import path from 'node:path'
import { AsyncLocalStorage } from 'node:async_hooks'
import { createHash } from 'node:crypto'
import { assetKind, validScope, isAudio } from './asset-refs.js'

const active = new AsyncLocalStorage()
export function projectId(filename) {
  const parts = path.relative('.', filename).split(path.sep)
  if (parts[0] === 'projects' && parts.length >= 3 && validScope(parts[1]))
    return parts[1]
  const slug = path
    .parse(filename)
    .name.toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .slice(0, 80)
  if (!validScope(slug) || slug !== path.parse(filename).name.toLowerCase())
    return (
      'project-' +
      createHash('sha256')
        .update(path.basename(filename))
        .digest('hex')
        .slice(0, 16)
    )
  return slug
}
export const withProject = (scope, fn) => active.run(scope, fn)
export const currentScope = () =>
  active.getStore() || projectId(process.argv[1] || 'local')
export function privateFolder(scope = currentScope()) {
  if (!validScope(scope)) throw Error('Invalid project scope')
  const dir = 'projects/' + scope + '/assets'
  safeDir(dir, true)
  return dir
}
function safeDir(dir, create = false) {
  let part = ''
  for (const component of dir.split('/')) {
    part = part ? part + '/' + component : component
    if (create && !fs.existsSync(part)) fs.mkdirSync(part, { recursive: true })
    const st = fs.lstatSync(part)
    if (st.isSymbolicLink() || !st.isDirectory())
      throw Error('Invalid asset directory')
  }
}
export function assetPath(ref, scope = currentScope()) {
  const kind = assetKind(ref, scope)
  if (!kind) throw Error('Invalid or out-of-project media')
  const cached =
    validScope(scope) &&
    'projects/' + scope + '/' + (kind === 'legacy' ? 'assets/' : '') + ref
  const file =
    kind === 'private'
      ? ref.startsWith('private/')
        ? 'projects/' + scope + '/assets/' + path.basename(ref)
        : ref
      : cached && fs.existsSync(cached)
        ? cached
        : kind === 'legacy'
          ? 'assets/' + ref
          : ref
  safeDir(path.dirname(file).split(path.sep).join('/'))
  const stat = fs.lstatSync(file)
  if (!stat.isFile() || stat.isSymbolicLink()) throw Error('Invalid media file')
  return file
}
export function listAssets(scope) {
  const refs = []
  for (const dir of [
    'assets/visuals',
    'assets/effects',
    ...(validScope(scope) && fs.existsSync('projects/' + scope + '/assets')
      ? ['projects/' + scope + '/assets']
      : []),
  ]) {
    safeDir(dir, true)
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const ref = dir.replace(/^public\//, '') + '/' + e.name
      if (e.isFile() && assetKind(ref, scope)) refs.push(ref)
    }
  }
  return refs.sort()
}
function digest(file) {
  const hash = createHash('sha256'),
    buffer = Buffer.allocUnsafe(256 * 1024),
    fd = fs.openSync(file, 'r')
  try {
    let n
    while ((n = fs.readSync(fd, buffer, 0, buffer.length, null)))
      hash.update(buffer.subarray(0, n))
    return hash.digest('hex').slice(0, 24)
  } finally {
    fs.closeSync(fd)
  }
}
function copyOnce(file, to) {
  try {
    fs.copyFileSync(file, to, fs.constants.COPYFILE_EXCL)
  } catch (err) {
    if (
      err.code !== 'EEXIST' ||
      !fs.lstatSync(to).isFile() ||
      digest(to) !== digest(file)
    )
      throw err
  }
}
export function importAsset(
  file,
  { scope = currentScope(), bus = 'Media' } = {},
) {
  const ext = path.extname(file).toLowerCase()
  if (!assetKind('item' + ext)) throw Error('Unsupported media extension')
  const relative = path.relative('.', file).split(path.sep).join('/')
  if (
    relative.startsWith('private/') ||
    /^projects\/[^/]+\/assets\//.test(relative)
  ) {
    assetPath(relative, scope)
    return relative
  }
  const local = assetKind(file, scope) === 'shared' ? file : relative
  if (assetKind(local, scope) === 'shared') {
    assetPath(local, scope)
    if (isAudio(local) && bus === 'Voice')
      throw Error('Shared effects cannot be used as narration')
    return local
  }
  const prefix =
    bus === 'Voice'
      ? 'voice'
      : bus === 'Bed'
        ? 'bed'
        : bus === 'Effects' && isAudio(file)
          ? 'fx'
          : 'asset'
  if (
    prefix === 'fx' &&
    /(?:^|[-_ ])(?:speech|voice|tts|narration|music|bed)(?:[-_ .]|$)/i.test(
      path.basename(file),
    )
  )
    throw Error('Speech and music are not effects')
  const name = path
    .parse(file)
    .name.replace(/[^a-zA-Z0-9_-]+/g, '-')
    .slice(0, 40)
  const dest =
    privateFolder(scope) + '/' + prefix + '-' + name + '-' + digest(file) + ext
  copyOnce(file, dest)
  return dest
}
export function copyApproved(file, category) {
  const dir = 'assets/' + category
  if (!['effects', 'visuals'].includes(category))
    throw Error('Invalid category')
  safeDir(dir, true)
  const hash = digest(file)
  const ext = path.extname(file).toLowerCase()
  const size = fs.statSync(file).size
  const existing = fs
    .readdirSync(dir, { withFileTypes: true })
    .find(
      (e) =>
        e.isFile() &&
        e.name.endsWith(ext) &&
        fs.statSync(dir + '/' + e.name).size === size &&
        digest(dir + '/' + e.name) === hash,
    )
  if (existing) return 'assets/' + category + '/' + existing.name
  const stem = path
    .parse(file)
    .name.replace(/^(asset|fx)-/, '')
    .replace(/-(?:[a-f0-9]{24}|[a-f0-9-]{36})$/, '')
  const dest = dir + '/' + stem + '-' + hash + ext
  copyOnce(file, dest)
  return dest
}
