import { blank, layer, sound, round } from '../system/model.js'
import originalParts from './study-parts.json' with { type: 'json' }
const parts = originalParts.map((p) => ({
  ...p,
  art: 'assets/visuals/' + p.art,
}))
export { parts as vectorParts }
export function svgPart(art, box, start = 0, options = {}) {
  if (
    !Array.isArray(box) ||
    box.length !== 4 ||
    !box.every(Number.isFinite) ||
    box[2] <= 0 ||
    box[3] <= 0
  )
    throw Error('Expected SVG bounds [x,y,width,height]')
  const [x, y, w, h] = box
  const { originX = 0, originY = 0, unit = 1, ...overrides } = options
  return layer('Vector', start, {
    art,
    text: art,
    width: w * unit,
    x: originX + unit * (x + w / 2),
    y: originY + unit * (y + h / 2),
    ...overrides,
  })
}
export function vectorPart(name, start = 0, options = {}) {
  const found = parts.find((p) => p.name === name)
  if (!found) throw Error('Unknown vector part ' + name)
  const { box, art, name: label, ...defaults } = found
  return svgPart(art, box, start, {
    text: label,
    originX: 80,
    originY: 689,
    unit: 0.92,
    ...defaults,
    ...options,
  })
}
export function vectorScene(
  start = 0,
  {
    duration = 7,
    words = true,
    effects = true,
    group = 'all',
    prefix = crypto.randomUUID(),
  } = {},
) {
  if (duration < 1 || !['all', 'left', 'right', 'city'].includes(group))
    throw Error('Invalid vector scene')
  const layers = []
  function enter(l, delay) {
    const d = round((delay * duration) / 7)
    l.id = prefix + '-' + l.text
    l.start = round(start + d)
    l.duration = round(duration - d)
    layers.push(l)
  }
  for (const p of parts) {
    const side = p.name.startsWith('left-')
      ? 'left'
      : p.name.startsWith('right-')
        ? 'right'
        : 'city'
    if ((group !== 'all' && group !== side) || p.name === 'spark') continue
    const l = vectorPart(p.name, 0, { effect: 'Rise' })
    enter(l, side === 'city' ? 0 : side === 'left' ? 0.28 : 0.47)
  }
  if (group === 'all') {
    for (const [i, x, y, w] of [
      [1, 198, 862, 56],
      [2, 918, 804, 42],
      [3, 965, 745, 24],
    ]) {
      enter(
        vectorPart('spark', 0, {
          text: 'spark-' + i,
          x,
          y,
          width: w,
          effect: 'Pop',
          phase: i * 0.24,
        }),
        1.26 + i * 0.16,
      )
    }
  }
  if (words)
    for (const [word, x, y, width, size, d] of [
      ['and', 519, 457, 115, 65, 0.1],
      ['every', 378, 534, 364, 137, 0.27],
      ['time', 738, 534, 322, 137, 0.41],
      ['you', 663, 602, 124, 65, 0.62],
      ['learn', 416, 1308, 166, 70, 1.25],
      ['something', 540, 1389, 671, 138, 1.48],
      ['new', 646, 1490, 280, 140, 1.78],
    ]) {
      enter(
        layer('Vector', 0, {
          text: word,
          x,
          y,
          width,
          size,
          effect: 'Pop',
          loop: 'Float',
          amount: 2,
          period: 3.5,
          phase: d / 2,
        }),
        d,
      )
    }
  if (effects)
    for (const [s, t] of [
      ['sweep', 0.04],
      ['pop', 0.52],
      ['type', 1.07],
      ['notify', 1.8],
      ['type', 4.4],
    ]) {
      const clip = sound(s, round(start + (t * duration) / 7), 0.14)
      if (clip.start + clip.duration <= start + duration) layers.push(clip)
    }
  return layers
}
export function vectorShowcase() {
  return {
    ...blank,
    name: 'Every time · SVG study',
    dots: false,
    bg: '#ffffff',
    seconds: 7,
    layers: vectorScene(0, { prefix: 'study' }),
  }
}
