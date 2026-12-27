import fs from 'node:fs'
import {
  presets,
  layer,
  voiceClips,
  poseFields,
  productShots,
  cardFaces,
} from '../model.mjs'
export const version = 1
export function migrate(source) {
  const data = structuredClone(source)
  if (!data || !Array.isArray(data.layers))
    throw Error('Expected a Nova project with a layers array')
  if (![undefined, 0, version].includes(data.schemaVersion))
    throw Error(
      'Unsupported project schema ' +
        data.schemaVersion +
        '; update the studio before editing',
    )
  if (data.schemaVersion !== version) {
    data.layers = data.layers.map((l) =>
      layer(l.type, l.start, {
        ...(!l.bus && l.type === 'Audio'
          ? { bus: l.src === 'node-loop.mp3' ? 'Voice' : 'Media' }
          : {}),
        ...l,
      }),
    )
    data.schemaVersion = version
  }
  return data
}
export function assets(project) {
  const files = new Set()
  for (const l of project.layers) {
    for (const f of [l.src, l.art, ...(l.satellites || [])]) if (f) files.add(f)
    if (l.type === 'Catalog') files.add('nova-catalog.png')
  }
  return [...files]
}
export function validate(p, { noVoice = false } = {}) {
  const check = (ok, msg) => {
    if (!ok) throw Error(msg)
  }
  check(
    Number.isFinite(p.seconds) && p.seconds >= 1 && p.layers.length,
    'Timeline needs clips and a length of at least 1 second',
  )
  const seen = new Set()
  for (const l of p.layers) {
    const label = l.id + ' (' + l.type + ')'
    check(l.id && !seen.has(l.id), 'Missing or duplicate layer id ' + label)
    seen.add(l.id)
    check(Object.hasOwn(presets, l.type), 'Unknown layer ' + label)
    const fields = poseFields(l)
    if (l.type === 'Product3D' || l.type === 'Card3D') {
      check(
        l.type === 'Product3D'
          ? productShots.includes(l.shot)
          : cardFaces.includes(l.face),
        'Unknown product preset ' + label,
      )
      check(
        Number.isFinite(l.perspective) &&
          l.perspective >= 1200 &&
          l.perspective <= 6000 &&
          Number.isFinite(l.speed) &&
          l.speed > 0 &&
          Number.isFinite(l.width) &&
          l.width > 0 &&
          Number.isFinite(l.phase) &&
          l.phase >= 0 &&
          l.phase <= 1 &&
          Number.isFinite(l.cycle) &&
          l.cycle >= 0,
        'Invalid product geometry or timing ' + label,
      )
      check(
        [l, ...(l.keys || [])].every(
          (k) => k.depth == null || k.depth <= l.perspective - 1000,
        ),
        'Depth too close to lens ' + label,
      )
    }
    if (l.type === 'Pointer')
      check(Number.isFinite(l.clickAt), 'Invalid pointer click ' + label)
    check(
      Number.isFinite(l.start) &&
        l.start >= 0 &&
        Number.isFinite(l.duration) &&
        l.duration > 0,
      'Invalid timing ' + label,
    )
    check(
      l.hidden || l.start + l.duration <= p.seconds + 0.034,
      'Clip extends past end of project: ' + label,
    )
    check(
      typeof l.text === 'string' &&
        fields.every((k) => Number.isFinite(l[k])) &&
        l.scale > 0 &&
        l.blur >= 0 &&
        l.opacity >= 0 &&
        l.opacity <= 1,
      'Invalid transform or text ' + label,
    )
    check(
      Array.isArray(l.keys) &&
        l.keys.every(
          (k) =>
            Number.isFinite(k.t) &&
            k.t >= 0 &&
            fields.every((f) => k[f] == null || Number.isFinite(k[f])),
        ),
      'Invalid keys ' + label,
    )
    if (['Video', 'Audio', 'Image'].includes(l.type))
      check(l.src, 'Missing src ' + label)
    if (['Video', 'Audio'].includes(l.type))
      check(
        Number.isFinite(l.volume) &&
          l.volume >= 0 &&
          l.volume <= 1 &&
          Number.isFinite(l.offset) &&
          l.offset >= 0,
        'Invalid media gain or offset ' + label,
      )
    if (l.times)
      check(
        l.times.length === l.text.trim().split(/\s+/).length &&
          l.times.every(
            (t, i) =>
              Number.isFinite(t) &&
              t >= 0 &&
              t < l.duration &&
              (!i || t >= l.times[i - 1]),
          ),
        'Caption timing mismatch ' + label,
      )
  }
  const media = assets(p)
  for (const src of media)
    check(
      typeof src === 'string' &&
        /^[\w-]+\.[a-z0-9]+$/i.test(src) &&
        fs.existsSync('public/' + src),
      'Missing or invalid public asset ' + src,
    )
  const voices = voiceClips(p)
  check(
    noVoice || voices.length,
    'No audible Voice layer. Add narration or explicitly use --no-voice for an intentional non-narrated film.',
  )
  return {
    name: p.name,
    schema: p.schemaVersion,
    seconds: p.seconds,
    layers: p.layers.length,
    files: media.length,
    voices: voices.length,
  }
}
export function matchSpeech(script, heard) {
  const tokens = (s) =>
    s
      .toLowerCase()
      .normalize('NFKC')
      .match(/[\p{L}\p{N}]+/gu) || []
  const a = tokens(script),
    b = tokens(heard),
    scores = Array(b.length + 1).fill(0)
  for (const word of a) {
    let diagonal = 0
    for (let j = 1; j <= b.length; j++) {
      const prev = scores[j]
      scores[j] =
        word === b[j - 1] ? diagonal + 1 : Math.max(prev, scores[j - 1])
      diagonal = prev
    }
  }
  return a.length ? scores.at(-1) / a.length : 0
}
