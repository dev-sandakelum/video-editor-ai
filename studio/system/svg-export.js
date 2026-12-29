import { assetPath } from './asset-store.js'
import fs from 'node:fs'
import path from 'node:path'
import { pose } from './model.js'
import { vectorPose, wordSvg } from '../motion/vector-motion.js'

function ratio(svg) {
  const root = svg.match(/<svg\b[^>]*>/i)?.[0] || ''
  const numbers = root
    .match(/\bviewBox\s*=\s*["']([^"']+)/i)?.[1]
    .trim()
    .split(/[\s,]+/)
    .map(Number)
  const w = Number(root.match(/\bwidth\s*=\s*["']([\d.]+)(?:px)?["']/i)?.[1])
  const h = Number(root.match(/\bheight\s*=\s*["']([\d.]+)(?:px)?["']/i)?.[1])
  if (w > 0 && h > 0) return h / w
  if (numbers?.length === 4 && numbers[2] > 0 && numbers[3] > 0)
    return numbers[3] / numbers[2]
  throw Error('SVG export needs a viewBox or pixel dimensions')
}
const fmt = (n) => Number(n.toFixed(4))
// A local, transparent viewport encloses every pose of one independently looping part.
export function animatePart(l, source) {
  const w = l.width,
    h = w * ratio(source)
  const ox = (w * l.pivotX) / 100,
    oy = (h * l.pivotY) / 100
  const n = Math.max(2, Math.ceil(30 * l.duration))
  let left = 0,
    top = 0,
    right = w,
    bottom = h
  const samples = Array.from({ length: n }, (_, i) => {
    const t = i / 30,
      p = pose(l, t),
      v = vectorPose(l, t)
    const a = (p.angle * Math.PI) / 180,
      rotation = p.angle + v.angle,
      scale = p.scale * v.scale
    const x = p.x - l.x + ox - Math.sin(a) * p.scale * v.y,
      y = p.y - l.y + oy + Math.cos(a) * p.scale * v.y
    const c = Math.cos((rotation * Math.PI) / 180) * scale,
      s = Math.sin((rotation * Math.PI) / 180) * scale
    for (const dx of [-ox, w - ox])
      for (const dy of [-oy, h - oy]) {
        const px = x + c * dx - s * dy,
          py = y + s * dx + c * dy
        left = Math.min(left, px)
        right = Math.max(right, px)
        top = Math.min(top, py)
        bottom = Math.max(bottom, py)
      }
    return {
      translate: fmt(x) + ' ' + fmt(y),
      rotate: fmt(rotation),
      scale: fmt(scale),
      opacity: fmt(p.opacity * v.opacity),
    }
  })
  function channel(key) {
    const vals = samples.map((p) => p[key])
    const attrs =
      'dur="' +
      n / 30 +
      's" repeatCount="indefinite" calcMode="discrete" values="' +
      vals.join(';') +
      '"'
    return key === 'opacity'
      ? '<animate attributeName="opacity" ' + attrs + '/>'
      : '<animateTransform attributeName="transform" type="' +
          key +
          '" ' +
          attrs +
          '/>'
  }
  const box = [left - 1, top - 1, right - left + 2, bottom - top + 2].map(fmt)
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    box[2] +
    '" height="' +
    box[3] +
    '" viewBox="' +
    box.join(' ') +
    '"><g>' +
    channel('opacity') +
    channel('translate') +
    '<g>' +
    channel('rotate') +
    '<g>' +
    channel('scale') +
    '<image x="' +
    -ox +
    '" y="' +
    -oy +
    '" width="' +
    w +
    '" height="' +
    h +
    '" href="data:image/svg+xml;base64,' +
    Buffer.from(source).toString('base64') +
    '"/></g></g></g></svg>'
  )
}
export function exportVectors(project, dir) {
  const list = project.layers.filter((l) => l.type === 'Vector' && !l.hidden)
  if (!list.length) throw Error('No visible Vector layers')
  for (const folder of ['static', 'animated'])
    fs.mkdirSync(path.join(dir, folder))
  const manifest = list.map((l, i) => {
    const name =
      String(i + 1).padStart(2, '0') +
      '-' +
      (l.text.replace(/[^a-z0-9_-]+/gi, '-').slice(0, 58) || 'part') +
      '.svg'
    const source = l.art
      ? fs.readFileSync(assetPath(l.art, project.assetScope), 'utf8')
      : wordSvg(l)
    fs.writeFileSync(path.join(dir, 'static', name), source)
    fs.writeFileSync(path.join(dir, 'animated', name), animatePart(l, source))
    return {
      id: l.id,
      name,
      start: l.start,
      duration: l.duration,
      loop: l.loop,
    }
  })
  fs.writeFileSync(
    path.join(dir, 'parts.json'),
    JSON.stringify(manifest, null, 2),
  )
  return manifest.length
}
