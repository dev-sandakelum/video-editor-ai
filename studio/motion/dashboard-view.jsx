import {mediaUrl} from './media.js'
import React, { useLayoutEffect, useRef } from 'react'
import { extras } from './dashboard-effects.js'
import { Img } from 'remotion'
import { panels } from './dashboard.js'
import { progress, ramp } from './product-motion.js'

const tau = 2 * Math.PI
function sample(c, i, u) {
  const labels = [
    'Revenue',
    'Weekly goals',
    'Sessions',
    'Traffic',
    'Audience',
    'Growth',
    'Downloads',
    'Conversion',
    'Retention',
  ]
  const colors = [
    '#24be75',
    '#4565ed',
    '#ed57a1',
    '#ff9542',
    '#735fea',
    '#138ce2',
  ]
  const k = i % 9,
    color = colors[k % 6]
  function text(s, x, y, size, ink = '#15172c') {
    c.fillStyle = ink
    c.font = '600 ' + size + 'px Segoe UI'
    c.fillText(s, x, y)
  }
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 600, 390)
  text(labels[k], 36, 62, 32, '#696c80')
  const q = ramp(u, 0.03, 0.2)
  if (k === 1 || k === 7) {
    for (let j = 0; j < 3; j++) {
      const value = [0.38, 0.83, 0.64][(j + k - 1) % 3]
      for (const [a, stroke] of [
        [1, '#eef1f6'],
        [value * q, colors[(j + 3) % 6]],
      ]) {
        c.beginPath()
        c.arc(126 + 174 * j, 215, 70, -tau / 4, tau * (a - 0.25))
        c.strokeStyle = stroke
        c.lineWidth = 12
        c.lineCap = 'round'
        c.stroke()
      }
      text(Math.round(100 * value * q) + '', 101 + j * 174, 228, 42)
    }
    return
  }
  const val = Math.round(
    [34021, 0, 8920, 15735, 4581, 2460, 7238, 0, 982][k] * q,
  )
  text((k === 0 ? '$' : '') + val.toLocaleString('en-US'), 35, 133, 62)
  text('↗ ' + (12 + k) + '.4%', 429, 119, 31, '#10ad6b')
  const points = [0.28, 0.56, 0.48, 0.72, 0.63, 0.8, 0.96]
  if (k === 3 || k === 8) {
    let a = -tau / 4
    for (const [j, p] of [0.46, 0.32, 0.22].entries()) {
      c.beginPath()
      c.arc(148, 261, 74, a, a + tau * p * q)
      c.strokeStyle = colors[j + 1]
      c.lineWidth = 37
      c.stroke()
      a += tau * p * q
      text(
        ['Direct', 'Social', 'Search'][j],
        290,
        221 + 54 * j,
        30,
        colors[j + 1],
      )
      text(Math.round(p * 100) + '%', 470, 221 + 54 * j, 30)
    }
    return
  }
  if (k % 2 === 0 && k !== 2) {
    points.forEach((p, j) => {
      const h =
        175 *
        p *
        ramp(u, 0.03 + j * 0.012, 0.18 + j * 0.012) *
        (1 + 0.06 * Math.sin(u * 24 + j))
      c.fillStyle = j === 6 ? color : color + '66'
      c.beginPath()
      c.roundRect(36 + j * 77, 354 - h, 61, h, 10)
      c.fill()
    })
  } else {
    c.beginPath()
    for (let x = 0; x <= 520; x += 2) {
      const y =
        300 -
        x * 0.18 +
        37 * Math.sin(x * 0.025 + k + u * 5) +
        15 * Math.sin(x * 0.057 + u * 8)
      c.lineTo(38 + x, 330 + (y - 330) * q)
    }
    c.lineWidth = 9
    c.strokeStyle = color
    c.stroke()
    c.lineTo(558, 365)
    c.lineTo(38, 365)
    c.closePath()
    const g = c.createLinearGradient(0, 165, 0, 360)
    g.addColorStop(0, color + '66')
    g.addColorStop(1, color + '00')
    c.fillStyle = g
    c.fill()
  }
}
function draw(canvas, l, t, images, cache) {
  const ctx = canvas.getContext('2d'),
    u = progress(l, t),
    list = panels(l)
  const source = images.get(l.art)
  const aspect = source
    ? source.naturalWidth / source.naturalHeight
    : (l.columns * 600) / (l.rows * 390)
  const W = Math.min(948, 1340 * aspect),
    H = W / aspect
  const band =
    l.mode === 'Ribbon'
      ? 1
      : l.mode === 'Tour'
        ? 0
        : ramp(u, 0.69, 0.79) * (1 - ramp(u, 0.875, 0.952))
  const order = l.order?.length
    ? l.order
    : [
        list.length - 1 > 1 ? Math.min(l.columns - 1, list.length - 1) : 0,
        0,
        list.length - 1,
      ]
  const focusEnd = l.mode === 'Tour' ? 0.88 : 0.69
  let cx = 0.5,
    cy = 0.5,
    zoom = 1,
    rot = 0
  order.forEach((idx, i) => {
    const [x, y, w, h] = list[idx],
      a = 0.16 + (i * (focusEnd - 0.16)) / order.length,
      b = a + (focusEnd - 0.16) / order.length
    const d = Math.min(0.065, (b - a) * 0.4)
    const weight = ramp(u, a, a + d) * (1 - ramp(u, b - d, b))
    cx += (x + w / 2 - 0.5) * weight
    cy += (y + h / 2 - 0.5) * weight
    zoom += (Math.min(4, 905 / (w * W), 1340 / (h * H)) * l.zoom - 1) * weight
    rot += weight * (i % 2 ? 1 : -1) * 0.077
  })
  const tilt = (l.tilt * Math.PI) / 180
  const intro = 1 - ramp(u, 0, 0.137)
  ctx.fillStyle = l.color
  ctx.fillRect(0, 0, 1080, 1920)
  ctx.save()
  ctx.translate(540, 960)
  ctx.rotate((rot + intro * 0.15) * (1 - band) - band * 0.21)
  const z = zoom * (1 - band) + band
  ctx.scale(z, z)
  ctx.translate((0.5 - cx) * W * (1 - band), (0.5 - cy) * H * (1 - band))
  const cards = list
    .map(([x, y, w, h], i) => {
      const img =
        (['Connect', 'Apps'].includes(l.mode)
          ? null
          : images.get(l.satellites?.[i])) || source
      let card = (cache[i] ??= document.createElement('canvas'))
      const ratio = (w * W) / (h * H)
      const sw = Math.max(2, Math.min(1400, Math.round(1400 * ratio))),
        sh = Math.max(2, Math.min(1400, Math.round(sw / ratio)))
      if (!img || card.asset !== img || card.region !== list[i].join()) {
        card.width = img ? sw : 600
        card.height = img ? sh : 390
        const c = card.getContext('2d')
        if (img) {
          const crop = img === source ? [x, y, w, h] : [0, 0, 1, 1]
          c.drawImage(
            img,
            crop[0] * img.naturalWidth,
            crop[1] * img.naturalHeight,
            crop[2] * img.naturalWidth,
            crop[3] * img.naturalHeight,
            0,
            0,
            sw,
            sh,
          )
        } else sample(c, i, u)
        card.asset = img
        card.region = list[i].join()
      }
      const step = tau / Math.max(5, list.length)
      const a = i * step + (l.mode === 'Ribbon' ? u * tau : (u - 0.805) * 11)
      const depth = Math.cos(a)
      return {
        i,
        x: (x + w / 2 - 0.5) * W,
        y: (y + h / 2 - 0.5) * H,
        w: w * W,
        h: h * H,
        card,
        a,
        depth,
        step,
      }
    })
    .sort((a, b) => a.depth - b.depth)
  if (['Tunnel', 'Apps', 'Connect', 'Folder'].includes(l.mode)) {
    ctx.restore()
    extras(
      ctx,
      l,
      u,
      cards.sort((a, b) => a.i - b.i),
      images,
    )
    return
  }
  for (const { i, x, y, w, h, card, a, depth, step } of cards) {
    const delay = (i / list.length) * 0.077
    const reveal =
      ramp(u, delay, delay + 0.067) * (1 - ramp(u, 0.945 + delay * 0.24, 0.998))
    if (reveal === 0) continue
    const radius = 455
    const size = 1 + 0.21 * depth
    const width = Math.max(2, w - l.gap),
      height = Math.max(2, h - l.gap)
    ctx.save()
    ctx.globalAlpha = reveal * (1 - band * 0.58 * Math.max(0, -depth))
    ctx.translate(
      x * (1 - band),
      y * (1 - band) + (1 - reveal) * (110 + (i % 3) * 85),
    )
    ctx.scale(0.85 + 0.15 * reveal, 0.85 + 0.15 * reveal)
    if (band < 0.001) {
      ctx.shadowColor = '#18246d1a'
      ctx.shadowBlur = 18
      ctx.shadowOffsetY = 7
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.roundRect(-width / 2, -height / 2, width, height, Math.min(16, l.gap))
      ctx.fill()
      ctx.clip()
      ctx.shadowColor = 'transparent'
      ctx.drawImage(card, -width / 2, -height / 2, width, height)
    } else {
      // Project narrow texture strips onto a cylinder, sorting its back panels first.
      const n = 110
      const point = (f) => {
        const theta = a + (f - 0.5) * step * 0.946
        const k = 1 + 0.21 * Math.cos(theta)
        return [
          (f - 0.5) * width * (1 - band) + band * radius * Math.sin(theta),
          -band * radius * Math.cos(theta) * Math.sin(tilt),
          (1 - band) * height +
            band *
              Math.min(355, (radius * step) / (card.width / card.height)) *
              k,
        ]
      }
      for (let j = 0; j < n; j++) {
        const [x0, y0, h0] = point(j / n),
          [x1, y1, h1] = point((j + 1) / n)
        const dx = x1 - x0
        if (Math.abs(dx) < 0.01) continue
        const edge = Math.min(j, n - 1 - j) / n,
          cut =
            edge < 0.046
              ? 0.07 * (1 - Math.sqrt(1 - (1 - edge / 0.046) ** 2))
              : 0
        ctx.save()
        ctx.translate(x0, y0)
        ctx.transform(Math.sign(dx), (y1 - y0) / Math.abs(dx), 0, 1, 0, 0)
        ctx.drawImage(
          card,
          (j * card.width) / n,
          cut * card.height,
          card.width / n,
          card.height * (1 - 2 * cut),
          0,
          h0 * (cut - 0.5),
          Math.abs(dx) + 0.85,
          h0 * (1 - 2 * cut),
        )
        ctx.restore()
      }
    }
    ctx.restore()
  }
  ctx.restore()
}
export function Dashboard({ l, t }) {
  const canvas = useRef(),
    refs = useRef(new Map()),
    cache = useRef([])
  const names = [...new Set([l.art, ...(l.satellites || [])].filter(Boolean))]
  function paint() {
    if (canvas.current && names.every((n) => refs.current.get(n)?.naturalWidth))
      draw(canvas.current, l, t, refs.current, cache.current)
  }
  useLayoutEffect(() => {
    paint()
  }, [l, t])
  return (
    <>
      {names.map((n) => (
        <Img
          key={n}
          ref={(e) => {
            if (e) refs.current.set(n, e)
            else refs.current.delete(n)
          }}
          style={{ display: 'none' }}
          src={mediaUrl(n)}
          onLoad={paint}
        />
      ))}
      <canvas
        ref={canvas}
        width={1080}
        height={1920}
        style={{ width: '100%', display: 'block' }}
      />
    </>
  )
}
