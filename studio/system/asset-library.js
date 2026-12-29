import { fonts, usedFonts } from './fonts.js'
import fs from 'node:fs'
import path from 'node:path'
import { canShare, isAudio, validScope, belongsTo } from './asset-refs.js'
import { assetPath, copyApproved, privateFolder } from './asset-store.js'
import { assets } from './project.js'
import { probe } from './audio.js'

export function shareAsset(project, id) {
  if (!id || !validScope(project.assetScope))
    throw Error('Choose a scoped project layer')
  const l = project.layers.find((x) => x.id === id)
  if (!canShare(project, l))
    throw Error(
      'Only private visuals and reviewed Effects imports can be copied. Voice and music are excluded.',
    )
  const ref = l.src || l.art,
    file = assetPath(ref, project.assetScope)
  if (isAudio(ref)) {
    const streams = probe(file).streams
    if (!streams.length || streams.some((s) => s.codec_type !== 'audio'))
      throw Error('Expected an effects-only audio file')
  } else if (/\.svg$/i.test(ref)) {
    const svg = fs.readFileSync(file, 'utf8')
    if (
      !/<svg[\s>]/i.test(svg) ||
      /<(?:audio|video|foreignObject|script)\b|data:(?:audio|video)\//i.test(
        svg,
      )
    )
      throw Error('Use standalone silent SVG artwork')
  } else if (probe(file).streams.some((s) => s.codec_type === 'audio')) {
    throw Error(
      'Use a silent visual. Mixed audio cannot enter the shared library.',
    )
  }
  return copyApproved(file, isAudio(ref) ? 'effects' : 'visuals')
}
export function copyAssets(project, dir, staging = false) {
  const scope = project.assetScope
  if (
    (scope != null && !validScope(scope)) ||
    project.layers.some((l) => !belongsTo(l, scope))
  )
    throw Error('Invalid project assets')
  for (const name of usedFonts(project)) {
    const { file, license } = fonts[name]
    const target = path.join(dir, staging ? 'fonts' : 'assets/fonts')
    fs.mkdirSync(target, { recursive: true })
    for (const item of [file, license]) {
      const local = scope && path.join('projects', scope, 'assets/fonts', item)
      copy(
        local && fs.existsSync(local) ? local : path.join('assets/fonts', item),
        path.join(target, item),
      )
    }
  }
  for (const ref of assets(project)) {
    const source = assetPath(ref, scope)
    const relative =
      ref.startsWith('projects/') || ref.startsWith('private/')
        ? 'assets/' + path.basename(ref)
        : ref.includes('/')
          ? ref
          : 'assets/' + ref
    const dest = path.join(dir, staging ? ref : relative)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    copy(source, dest)
  }
}
function copy(source, dest) {
  if (path.resolve(source) === path.resolve(dest)) return
  fs.copyFileSync(source, dest, fs.constants.COPYFILE_EXCL)
}
export function snapshot(project) {
  if (!validScope(project.assetScope)) throw Error('Missing project folder')
  const root = 'projects/' + project.assetScope
  privateFolder(project.assetScope)
  copyAssets(project, root)
  return root
}
export function renderAssets(project) {
  const temp = path.resolve(snapshot(project), 'temp')
  fs.mkdirSync(temp, { recursive: true })
  const dir = fs.mkdtempSync(path.join(temp, 'nova-render-'))
  const dispose = () => {
    if (
      path.dirname(dir) !== temp ||
      !path.basename(dir).startsWith('nova-render-')
    )
      throw Error('Invalid temporary path')
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
  }
  try {
    copyAssets(project, dir, true)
    return { flags: ['--public-dir=' + dir], dispose }
  } catch (error) {
    dispose()
    throw error
  }
}
