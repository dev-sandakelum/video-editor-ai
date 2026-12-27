import { layer, round } from '../model.mjs'
export { splitTimelineClip as splitClip } from '../product-motion.mjs'
import { captions, importAsset, probe, transcribe } from './audio.mjs'

export function mediaClip(
  file,
  { start = 0, offset = 0, duration, ...options } = {},
) {
  const src = importAsset(file)
  if (/\.(png|jpg|jpeg|webp|gif)$/i.test(src))
    return layer('Image', start, { src, duration: duration ?? 4, ...options })
  const info = probe(file)
  const type = info.streams.some((s) => s.codec_type === 'video')
    ? 'Video'
    : 'Audio'
  const available = Number(info.format.duration) - offset
  if (available <= 0 || duration > available + 0.034)
    throw Error('Trim exceeds source media')
  return layer(type, round(start), {
    src,
    offset: round(offset),
    duration: round(duration ?? available),
    bus: 'Media',
    ...options,
  })
}
export function transcribeClip(clip, options = {}) {
  const words = transcribe('public/' + clip.src).filter(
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
