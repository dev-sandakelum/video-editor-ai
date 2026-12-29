import { fonts, usedFonts } from '../fonts.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { canShare, isAudio, validScope, belongsTo } from '../asset-refs.mjs'
import { assetPath, copyApproved } from './asset-store.mjs'
import { assets } from './project.mjs'
import { probe } from './audio.mjs'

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
    const target = path.join(dir, staging ? 'fonts' : 'public/fonts')
    fs.mkdirSync(target, { recursive: true })
    for (const item of [file, license])
      fs.copyFileSync(
        path.join('public/fonts', item),
        path.join(target, item),
        fs.constants.COPYFILE_EXCL,
      )
  }
  for (const ref of assets(project)) {
    const source = assetPath(ref, scope)
    const dest = path.join(dir, staging ? ref : source)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(source, dest, fs.constants.COPYFILE_EXCL)
  }
}
export function renderAssets(project) {
  if (!assets(project).some((ref) => ref.startsWith('private/')))
    return { flags: [], dispose() {} }
  fs.mkdirSync('.cache', { recursive: true })
  const dir = fs.mkdtempSync(path.resolve('.cache', 'nova-render-'))
  const dispose = () => {
    if (
      path.dirname(dir) !== path.resolve('.cache') ||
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
