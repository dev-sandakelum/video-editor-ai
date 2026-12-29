import { assetPath } from './asset-store.js'
import { validScope, assetKind } from './asset-refs.js'
import { panels, modes } from '../motion/dashboard.js'
import { loops } from '../motion/vector-motion.js'
import {
  presets,
  controlGlyphs,
  layer,
  voiceClips,
  poseFields,
  productShots,
  cardFaces,
} from './model.js'
export const version = 1
// A copied timeline belongs to the new folder. Never read another folder's media.
export function inFolder(source, id) {
  if (!validScope(id)) throw Error('Invalid project folder')
  const data = migrate(source)
  const original = data.assetScope ?? id
  const local = (ref) =>
    assetKind(ref, original) === 'private'
      ? 'projects/' + id + '/assets/' + ref.split('/').at(-1)
      : ref
  for (const clip of data.layers) {
    if (clip.src) clip.src = local(clip.src)
    if (clip.art) clip.art = local(clip.art)
    if (clip.satellites) clip.satellites = clip.satellites.map(local)
  }
  data.assetScope = id
  return data
}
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
  check(
    p.assetScope == null || validScope(p.assetScope),
    'Invalid project asset scope',
  )
  if (p.mix?.Bed !== undefined)
    check(
      Number.isFinite(p.mix.Bed) && p.mix.Bed >= 0 && p.mix.Bed <= 1,
      'Invalid music maximum',
    )
  const seen = new Set()
  for (const l of p.layers) {
    const label = l.id + ' (' + l.type + ')'
    check(l.id && !seen.has(l.id), 'Missing or duplicate layer id ' + label)
    seen.add(l.id)
    check(Object.hasOwn(presets, l.type), 'Unknown layer ' + label)
    const fields = poseFields(l)
    if (l.type === 'Dashboard') {
      check(
        modes.includes(l.mode) &&
          [l.rows, l.columns].every(
            (n) => Number.isInteger(n) && n >= 1 && n <= 6,
          ) &&
          [l.zoom, l.speed, l.width].every(
            (n) => Number.isFinite(n) && n > 0,
          ) &&
          [l.phase, l.cycle, l.gap, l.tilt].every(Number.isFinite) &&
          l.cycle >= 0 &&
          l.gap >= 0,
        'Invalid dashboard settings',
      )
      const list = panels(l)
      check(
        Array.isArray(list) &&
          list.length <= 36 &&
          list.every(
            (r) =>
              Array.isArray(r) &&
              r.length === 4 &&
              r.every(Number.isFinite) &&
              r[0] >= 0 &&
              r[1] >= 0 &&
              r[2] > 0 &&
              r[3] > 0 &&
              r[0] + r[2] <= 1.000001 &&
              r[1] + r[3] <= 1.000001,
          ),
        'Invalid dashboard crop',
      )
      if (l.order)
        check(
          Array.isArray(l.order) &&
            l.order.every(
              (i) => Number.isInteger(i) && i >= 0 && i < list.length,
            ),
          'Invalid dashboard order',
        )
    }
    if (l.type === 'Flow') check(l.art, 'Missing Flow portrait ' + label)
    if (l.type === 'Vector') {
      check(
        loops.includes(l.loop) &&
          [l.width, l.size, l.period].every(
            (x) => Number.isFinite(x) && x > 0,
          ) &&
          [l.pivotX, l.pivotY, l.amount].every(
            (x) => Number.isFinite(x) && x >= 0 && x <= 100,
          ) &&
          (l.loop !== 'Breathe' || l.amount < 100) &&
          Number.isFinite(l.phase) &&
          (!l.art || /\.svg$/i.test(l.art)),
        'Invalid SVG motion or asset ' + label,
      )
    }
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
    if (l.type === 'Control')
      check(
        controlGlyphs.includes(l.glyph) &&
          [l, ...(Array.isArray(l.keys) ? l.keys : [])].every(
            (k) =>
              k.hot === undefined ||
              (Number.isFinite(k.hot) && k.hot >= 0 && k.hot <= 1),
          ),
        'Invalid control ' + label,
      )
    if (l.type === 'Tile')
      check(
        [l, ...(Array.isArray(l.keys) ? l.keys : [])].every(
          (k) =>
            k.radius === undefined ||
            (Number.isFinite(k.radius) && k.radius >= 0),
        ) &&
          [l.panX, l.panY].every(
            (v) => Number.isFinite(v) && v >= 0 && v <= 100,
          ) &&
          Number.isFinite(l.shade) &&
          l.shade >= 0 &&
          l.shade <= 1 &&
          (!l.art || /\.(png|jpe?g|webp|gif|svg)$/i.test(l.art)),
        'Invalid tile ' + label,
      )
    if (l.type === 'Box' || l.type === 'Tile')
      check(
        [l, ...(Array.isArray(l.keys) ? l.keys : [])].every((k) =>
          ['width', 'height'].every(
            (f) => k[f] == null || (Number.isFinite(k[f]) && k[f] > 0),
          ),
        ),
        'Invalid box dimensions ' + label,
      )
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
  for (const src of media) {
    check(
      assetKind(src, p.assetScope),
      'Missing or invalid public or private asset ' + src,
    )
    try {
      assetPath(src, p.assetScope)
    } catch {
      throw Error('Missing or invalid public or private asset ' + src)
    }
  }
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
