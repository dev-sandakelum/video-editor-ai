import { isAudio } from './asset-refs.js'
import { assetPath, currentScope } from './asset-store.js'
import { layer, round, setMusicSource } from './model.js'
export { splitTimelineClip as splitClip } from '../motion/product-motion.js'
import { captions, importAsset, probe, transcribe } from './audio.js'

export function mediaClip(
  file,
  { start = 0, offset = 0, duration, ...options } = {},
) {
  const src = importAsset(file, { bus: options.bus, scope: options.scope })
  delete options.scope
  if (/\.svg$/i.test(src))
    return layer('Vector', start, {
      art: src,
      text: file.split(/[\\/]/).pop(),
      duration: duration ?? 4,
      ...options,
    })
  if (/\.(png|jpg|jpeg|webp|gif)$/i.test(src))
    return layer('Image', start, { src, duration: duration ?? 4, ...options })
  const info = probe(assetPath(src, src.split('/')[1]))
  const type =
    !isAudio(src) && info.streams.some((s) => s.codec_type === 'video')
      ? 'Video'
      : 'Audio'
  const bus =
    options.bus ??
    (src.split('/').at(-1).startsWith('bed-') ? 'Bed' : undefined)
  const available = Number(info.format.duration) - offset
  if (available <= 0 || (bus !== 'Bed' && duration > available + 0.034))
    throw Error('Trim exceeds source media')
  return layer(type, round(start), {
    src,
    offset: round(offset),
    duration: round(duration ?? available),
    bus:
      bus ??
      (src.startsWith('assets/effects/') ||
      src.split('/').at(-1).startsWith('fx-')
        ? 'Effects'
        : /^(voice|speech)-/.test(src.split('/').at(-1))
          ? 'Voice'
          : 'Media'),
    ...options,
  })
}
export function transcribeClip(clip, options = {}) {
  const words = transcribe(assetPath(clip.src, clip.src.split('/')[1])).filter(
    (w) => w.start >= clip.offset && w.start < clip.offset + clip.duration,
  )
  if (!words.length) throw Error('No words in selected media range')
  return captions(words, {
    ...options,
    start: clip.start - clip.offset,
    until: clip.start + clip.duration,
  })
}
export function revise(project, id, changes) {
  const p = structuredClone(project)
  const i = p.layers.findIndex((l) => l.id === id)
  if (i === -1) throw Error('Unknown layer ' + id)
  const item = p.layers[i]
  const patch = typeof changes === 'function' ? changes(item) : changes
  if (patch === null) p.layers.splice(i, 1)
  else p.layers[i] = { ...item, ...patch }
  return p
}

export function withBackgroundMusic(project, file, options = {}) {
  if (!isAudio(file)) throw Error('Expected a WAV, MP3, M4A or OGG file')
  const scope = project.assetScope ?? options.scope ?? currentScope()
  const src = importAsset(file, { bus: 'Bed', scope })
  const info = probe(assetPath(src, scope))
  if (
    !info.streams.some((s) => s.codec_type === 'audio') ||
    !(Number(info.format.duration) >= 1 / 30)
  )
    throw Error('Invalid music file')
  return setMusicSource(
    { ...project, assetScope: scope },
    src,
    file.split(/[\\/]/).pop(),
    options,
  )
}
