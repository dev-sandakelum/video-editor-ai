import { ramp } from './product-motion.mjs'
const tau = 2 * Math.PI
const names = [
  'Trends',
  'Cloud',
  'Mail',
  'Calendar',
  'Studio',
  'Notes',
  'Files',
  'Insights',
  'Chat',
]
const palette = [
  '#5942ef',
  '#00afc2',
  '#ee5358',
  '#2872f5',
  '#f58c31',
  '#ef528e',
  '#19ae87',
  '#4662fc',
  '#9163fe',
]
function grad(c, y, h, a, b) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  return g
}
function box(c, x, y, w, h, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}
function text(c, str, x, y, size, color = '#17172d', max = 960) {
  c.fillStyle = color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '600 ' + size + 'px Segoe UI'
  c.fillText(str, x, y, max)
}
function place(c, x, y, s, a, fn) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(s, s)
  fn()
  c.restore()
}
function tile(c, card, w, h, light = false) {
  c.save()
  c.shadowColor = light ? '#91d5ffad' : '#24246729'
  c.shadowBlur = light ? 38 : 24
  c.shadowOffsetY = 9
  box(c, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.082, 'white')
  c.shadowColor = 'transparent'
  c.clip()
  const k = Math.min(w / card.width, h / card.height)
  c.drawImage(
    card,
    (-card.width * k) / 2,
    (-card.height * k) / 2,
    card.width * k,
    card.height * k,
  )
  c.restore()
}
function pointer(c, x, y, press) {
  place(c, x, y, 1 - 0.2 * press, -0.16, () => {
    const p = new Path2D(
      'M0 19Q-8 -10 22 2L151 66Q173 80 145 95L88 105L54 148Q34 168 28 139Z',
    )
    c.shadowColor = '#421de895'
    c.shadowBlur = 20
    c.shadowOffsetY = 20
    for (let i = 14; i >= 0; i -= 2) {
      c.save()
      c.translate(0, i)
      c.fillStyle = i ? '#5b37db' : grad(c, 0, 145, '#e3dfff', '#8662ff')
      c.fill(p)
      c.restore()
      c.shadowColor = 'transparent'
    }
    c.strokeStyle = '#b0a1ff'
    c.lineWidth = 6
    c.stroke(p)
  })
}
function icon(c, i, label, img) {
  c.save()
  c.shadowColor = '#3b258916'
  c.shadowBlur = 22
  c.shadowOffsetY = 11
  box(c, -119, -119, 238, 238, 42, 'white')
  c.shadowColor = 'transparent'
  c.translate(0, label ? -25 : 0)
  if (img) {
    const k = 133 / Math.max(img.width, img.height)
    c.drawImage(
      img,
      (-img.width * k) / 2,
      (-img.height * k) / 2,
      img.width * k,
      img.height * k,
    )
  } else {
    const color = palette[i % 9]
    place(c, 0, 0, 1, 0, () => {
      if (i % 5 === 0)
        for (let j = 0; j < 3; j++)
          box(c, -54 + j * 39, 6 - 26 * j, 30, 45 + 26 * j, 15, color)
      if (i % 5 === 1)
        for (let j = 0; j < 4; j++) {
          c.rotate(tau / 4)
          box(c, 4, -55, 31, 54, 15, palette[(i + j) % 9])
        }
      if (i % 5 === 2) {
        c.strokeStyle = color
        c.lineWidth = 20
        c.lineJoin = 'round'
        c.stroke(new Path2D('M-51 45V-36L0 1L51 -36V45'))
      }
      if (i % 5 === 3) {
        box(c, -53, -53, 106, 106, 24, color)
        text(c, '31', 0, 0, 52, 'white')
      }
      if (i % 5 === 4) {
        for (let j = 0; j < 3; j++) {
          c.rotate(tau / 3)
          box(c, -19, -62, 38, 75, 18, color)
        }
      }
    })
  }
  if (label) text(c, label, 0, 99, 29, '#17172d', 211)
  c.restore()
}
function tunnel(c, l, u, cards) {
  const g = c.createRadialGradient(0, 0, 30, 0, 0, 1150)
  g.addColorStop(0, '#2865a9')
  g.addColorStop(1, '#071829')
  box(c, -540, -960, 1080, 1920, 0, g)
  const zoom = ramp(u, 0.58, 0.87)
  const twist = (1 - zoom) * (0.6 + u * 1.6)
  for (let row = 0; row < 4; row++) {
    const count = 8 + row * 4,
      r = (348 + row * 274 + 110 * u) * (1 + zoom * 2.8)
    if (r > 1470) continue
    for (let j = 0; j < count; j++) {
      const a = (tau * j) / count + twist + row * 0.34
      const card = cards[(row * 3 + j) % cards.length].card
      const w = 196 + row * 34,
        h = (w * card.height) / card.width
      place(c, Math.cos(a) * r, Math.sin(a) * r, 1, a, () => {
        c.globalAlpha = 0.88 - row * 0.07
        const trail = 6 + row * 7 + 65 * Math.sin(zoom * Math.PI)
        c.filter = 'blur(' + (0.9 + row * 1.65) + 'px)'
        for (let k = 5; k >= 0; k--) {
          c.globalAlpha = k ? 0.055 : 0.81
          c.drawImage(card, -w / 2 + (k * trail) / 5, -h / 2, w, h)
        }
      })
    }
  }
  const hero = cards[l.order?.[0] ?? 0].card
  place(
    c,
    0,
    0,
    (0.57 + 0.43 * zoom) * l.zoom,
    (1 - zoom) * (0.54 - u * 0.33),
    () => {
      const w = Math.min(800, (1190 * hero.width) / hero.height)
      tile(c, hero, w, (w * hero.height) / hero.width, true)
    },
  )
}
export function extras(ctx, l, u, cards, images) {
  const c = ctx
  c.save()
  c.translate(540, 960)
  const labels = l.text === 'Dashboard' ? [] : l.text.split('\n')
  const drawIcon = (i, show) =>
    icon(
      c,
      i,
      show ? labels[i] || names[i % 9] : '',
      images.get(l.satellites?.[i]),
    )
  if (l.mode === 'Tunnel') tunnel(c, l, u, cards)
  else if (l.mode === 'Apps') {
    box(c, -540, -960, 1080, 1920, 0, grad(c, -960, 1920, '#afa8fa', '#f2faff'))
    const n = labels.length || names.length
    const travel = ramp(u, 0, 0.54) * 2 + ramp(u, 0.76, 1)
    const press = Math.sin(Math.PI * ramp(u, 0.54, 0.64))
    for (let row = 0; row < 2; row++)
      for (let j = -6; j <= 6; j++) {
        const x =
          (j + (row ? travel : -travel) + 0.5 * (1 - row)) * (240 + l.gap)
        if (Math.abs(x) > 715) continue
        const i = (((j + row * 4) % n) + n) % n
        place(
          c,
          x,
          row ? 141 : -141,
          1 - (row && j === -2 ? 0.12 * press : 0),
          0,
          () => {
            c.globalAlpha = 1 - 0.93 * ramp(Math.abs(x), 342, 650)
            drawIcon(i, true)
            if (row && j === -2 && u > 0.59) {
              box(c, 71, -121, 54, 54, 27, '#6549de')
              text(c, '✓', 98, -94, 35, 'white')
            }
          },
        )
      }
    pointer(
      c,
      390 - 337 * ramp(u, 0.15, 0.54) + 120 * ramp(u, 0.68, 0.96),
      620 - 421 * ramp(u, 0.15, 0.54) + 190 * ramp(u, 0.68, 0.96),
      press,
    )
  } else {
    box(c, -540, -960, 1080, 1920, 0, grad(c, -960, 1920, '#f2edff', '#fff'))
    const folder = l.mode === 'Folder'
    const words = labels.length
      ? labels
      : folder
        ? ['Turn ideas', 'into', 'action', 'Open', 'your files']
        : ['Scattered', 'data', 'One clear view']
    const end = ramp(u, 0.69, 0.91)
    if (!folder) {
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6 + u * 0.42 + 0.21
        place(
          c,
          Math.cos(a) * (404 + end * 580),
          Math.sin(a) * (618 + end * 700),
          0.69 * ramp(u, 0.09 + i * 0.018, 0.23 + i * 0.018),
          Math.sin(a) * 0.29,
          () => drawIcon(i, false),
        )
      }
      const wave = ramp(u, 0.39, 0.63)
      const path = new Path2D()
      for (let x = -545; x <= -545 + 1090 * wave; x += 3) {
        const y = 174 + 104 * Math.sin(x * 0.007 + u * 6)
        path.lineTo(x, y)
        if (x + 3 > -545 + 1090 * wave && wave > 0)
          text(c, '✦', x, y, 63, '#6355ff')
      }
      c.strokeStyle = '#6767ff'
      c.lineWidth = 5
      c.stroke(path)
      path.lineTo(-545 + 1090 * wave, 550)
      path.lineTo(-545, 550)
      path.closePath()
      c.fillStyle = grad(c, 70, 450, '#8080ff99', '#8686fe00')
      c.fill(path)
    }
    const idx = u < 0.16 ? 0 : u < 0.32 ? 1 : 2
    const change = Math.min(Math.abs(u - 0.16), Math.abs(u - 0.32))
    c.save()
    c.globalAlpha = 1 - end
    c.filter = 'blur(' + (1 - ramp(change, 0, 0.04)) * 11 + 'px)'
    const shift = folder ? ramp(u, 0.38, 0.54) : 0
    text(
      c,
      words[idx] || '',
      0,
      -96 - shift * 280,
      105,
      idx === 1 ? '#426cff' : '#14132a',
    )
    c.restore()
    if (folder) {
      const appear = ramp(u, 0.38, 0.56)
      place(c, 0, 60, appear * (1 + end * 5), 0.13 - 0.15 * end, () => {
        c.globalAlpha = 1 - end
        box(c, -193, -160, 386, 311, 32, '#2a65ff')
        for (let i = 0; i < 3; i++)
          place(c, (i - 1) * 28, -52 - 40 * appear, 1, (i - 1) * 0.13, () =>
            tile(c, cards[i % cards.length].card, 270, 192),
          )
        box(c, -200, -37, 400, 210, 32, grad(c, -37, 210, '#aedfff', '#3476ff'))
        text(c, words[3] || 'Open', 0, 69, 43, 'white', 340)
      })
      c.save()
      c.globalAlpha = appear * (1 - end)
      text(c, words[4] || '', 0, 381, 64, '#2863ef')
      pointer(
        c,
        444 - 310 * ramp(u, 0.48, 0.66),
        586 - 473 * ramp(u, 0.48, 0.66),
        Math.sin(Math.PI * ramp(u, 0.63, 0.71)),
      )
      c.restore()
    }
    if (end > 0)
      place(c, 0, 500 * (1 - end), 0.55 + 0.45 * end, (1 - end) * 0.18, () => {
        c.globalAlpha = end
        for (const { x, y, w, h, card } of cards)
          place(c,x,y,1,0,()=>tile(c, card, Math.max(2, w - l.gap), Math.max(2, h - l.gap)))
      })
  }
  c.restore()
}
