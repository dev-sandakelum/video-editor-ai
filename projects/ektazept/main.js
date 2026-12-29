// Ektazept • By Four. All times are absolute seconds, all elements are Nova layers.
import fs from 'node:fs'
import {
  blank,
  layer,
  round,
  probe,
  sound,
  withBackgroundMusic,
} from '../../studio/system/api.js'
const root = 'projects/ektazept/assets/',
  layers = []
const ink = '#091634',
  blue = '#154af6',
  purple = '#6d39ff',
  white = '#ffffff',
  green = '#00ab79'
const defs = `<linearGradient id="brand" x2="1" y2=".5"><stop stop-color="#00c4ff"/><stop offset=".47" stop-color="#064dff"/><stop offset="1" stop-color="#9429f5"/></linearGradient><linearGradient id="dark" x2=".55" y2="1"><stop stop-color="#05102c"/><stop offset=".64" stop-color="#152c79"/><stop offset="1" stop-color="#10112c"/></linearGradient><linearGradient id="glass" x2=".2" y2="1"><stop stop-color="#b3f4ff" stop-opacity=".92"/><stop offset=".5" stop-color="#3880ff" stop-opacity=".87"/><stop offset="1" stop-color="#6f36f7" stop-opacity=".88"/></linearGradient>`
const g = 'url(#brand)'
const rect = (x, y, w, h, r, c = white, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${more}/>`
const dot = (x, y, r, c = blue) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const path = (d, c, w = 0) =>
  `<path d="${d}" fill="${w ? 'none' : c}" stroke="${w ? c : 'none'}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const tt = (
  x,
  y,
  s,
  t,
  c = ink,
  weight = 700,
  anchor = 'start',
  sp = -0.03 * s,
) =>
  `<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}" font-family="Arial, sans-serif" font-weight="${weight}" font-size="${s}" letter-spacing="${sp}">${t}</text>`
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const check = (x, y, r, c = green) =>
  dot(x, y, r, c) +
  path(
    `M${x - 0.42 * r} ${y} l${0.29 * r} ${0.3 * r} l${0.55 * r} ${-0.62 * r}`,
    white,
    r * 0.15,
  )
const petal = (x, y, r, c = blue) =>
  `<g transform="translate(${x} ${y}) scale(${r / 40})">${seq(8, (i) => `<ellipse cy="-20" rx="10" ry="19" fill="${c}" transform="rotate(${i * 45})"/>`)}${dot(0, 0, 9, white)}</g>`
const render = (name, w, h, body) => {
  const file = root + name + '.svg'
  fs.writeFileSync(
    file,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`,
  )
  return file
}
function put(type, a, b, options) {
  const l = layer(type, round(a), { duration: round(b) - round(a), ...options })
  layers.push(l)
  return l
}
function art(name, a, b, x, y, w, h, body, opts = {}) {
  return put('Vector', a, b, {
    text: name,
    art: render(name, w, h, body),
    x,
    y,
    width: w,
    ...opts,
  })
}
function photo(file, a, b, x, y, width, height, opts = {}) {
  return put('Image', a, b, {
    src: root + file + '.png',
    text: file,
    x,
    y,
    width,
    height,
    radius: 0,
    fit: 'Cover',
    ...opts,
  })
}
const box = (a, b, x, y, width, height, fill, radius = 0, opts = {}) =>
  put('Box', a, b, {
    x,
    y,
    width,
    height,
    fill,
    radius,
    shadow: false,
    ...opts,
  })
const keys = (...arr) =>
  arr.map(([t, x, y, scale = 1, angle = 0, opacity = 1, blur = 0]) => ({
    t: round(t),
    x,
    y,
    scale,
    angle,
    opacity,
    blur,
  }))
function headline(name, a, b, y, txt, size, color = ink, opts = {}) {
  const h = Math.ceil(size * 1.34)
  return art(
    name,
    a,
    b,
    540,
    y,
    1060,
    h,
    tt(
      530,
      h / 2 + size * 0.335,
      size,
      txt,
      color,
      700,
      'middle',
      -size * 0.072,
    ),
    { effect: 'Rise', ...opts },
  )
}
const label = (a, b, y, text, color = blue, opts = {}) =>
  put('Text', a, b, {
    y,
    text,
    width: 940,
    size: 32,
    weight: 700,
    color,
    effect: 'Fade',
    ...opts,
  })
const fx = (name, t, gain = 0.17) => layers.push(sound(name, t, gain))
function shade(a, b, opacity = 0.75) {
  art(
    'portrait-shade',
    a,
    b,
    540,
    960,
    1080,
    1920,
    `<defs><linearGradient id="shadow" x2="0" y2="1"><stop stop-color="#060c25" stop-opacity=".34"/><stop offset=".43" stop-color="#060c25" stop-opacity=".03"/><stop offset=".75" stop-color="#060c25" stop-opacity=".62"/><stop offset="1" stop-color="#060c25"/></linearGradient></defs>` +
      rect(0, 0, 1080, 1920, 0, 'url(#shadow)'),
    { opacity },
  )
}
function swipe(t) {
  for (const [i, c] of [purple, g, white].entries()) {
    art(
      'ribbon-' + i,
      t - 0.42 + i * 0.067,
      t + 0.32 + i * 0.067,
      540,
      960,
      2200,
      1480,
      rect(0, 0, 2200, 1480, 380, c),
      {
        ease: 'Linear',
        keys: keys([0, 540, 3100, 1, -19], [0.73, 540, -1200, 1, -19]),
      },
    )
  }
  fx('sweep', t - 0.26, 0.21)
}
// 01. The brief. A warm, full-bleed photograph and a single incoming message.
photo('macro', 0, 4.4, 540, 960, 1080, 1920, {
  keys: keys(
    [0, 540, 932, 1.26, 4, 1, 10],
    [0.55, 540, 940, 1.17, 2],
    [4.4, 540, 960, 1.05, -1],
  ),
})
shade(0, 4.4)
art(
  'friday',
  0,
  4.4,
  540,
  282,
  960,
  90,
  tt(480, 62, 37, 'FRIDAY   /   COLOMBO', white, 700, 'middle', 5),
  { effect: 'Fade' },
)
headline('time', 0.08, 4.4, 448, '3:12 PM', 169, white, {
  effect: 'Defocus',
  keys: keys([0, 540, 454, 0.94], [4.3, 540, 421, 1]),
})
art(
  'first-ping',
  0.52,
  4.4,
  540,
  1204,
  916,
  232,
  rect(0, 0, 916, 232, 55, white, 'opacity=".97"') +
    rect(34, 52, 126, 126, 38, g) +
    path(
      'M64 97 Q64 85 78 85 H116 Q131 85 131 99 V119 Q131 133 117 133 H90 L75 146 V132 Q64 130 64 118 Z',
      white,
    ) +
    tt(194, 69, 32, 'New order', blue) +
    tt(862, 69, 29, 'now', '#64718c', 400, 'end') +
    tt(194, 133, 43, 'Can you get these to her') +
    tt(194, 185, 43, 'by four?'),
  { effect: 'Pop', keys: keys([0, 540, 1234], [3.65, 540, 1175, 1.025]) },
)
fx('notify', 0.47, 0.19)
// 02. Details scattered across a conversation.
box(4.4, 9.4, 540, 960, 1080, 1920, '#f3f6ff')
headline('one', 4.4, 9.4, 390, 'One bouquet.', 137)
headline('three', 5.42, 9.4, 542, 'Three messages.', 115, g)
const messages = [
  ['12 coral roses, please.', '3:12 PM', 439, 818, -6],
  ['Can you add a note?', '3:14 PM', 639, 1033, 5],
  ['Wait, new address!', '3:16 PM', 442, 1250, -4],
]
for (const [i, [copy, when, x, y, angle]] of messages.entries()) {
  const a = [4.65, 5.73, 6.42][i],
    d = 8.94 - a
  const dark = i === 1
  art(
    'ping-' + i,
    a,
    9.36,
    x,
    y,
    748,
    186,
    rect(0, 0, 748, 186, 44, dark ? blue : white) +
      petal(78, 92, 44, dark ? white : '#ff7958') +
      tt(147, 87, 48, copy, dark ? white : ink) +
      tt(147, 137, 30, when, dark ? '#dce4ff' : '#788099', 400),
    {
      shadow: true,
      radius: 44,
      effect: 'Pop',
      keys: keys(
        [0, x, y + 74, 0.94, angle * 1.8],
        [0.46, x, y, 1, angle],
        [d - 1.7, x, y - 12, 1, angle],
        [
          d - 0.91,
          x,
          i === 2 ? 1100 : y - 26,
          i === 2 ? 1.17 : 0.93,
          angle * 0.5,
          i === 2 ? 1 : 0.7,
          i === 2 ? 0 : 9,
        ],
        [
          d - 0.44,
          x,
          i === 2 ? 1100 : y - 26,
          i === 2 ? 1.17 : 0.93,
          angle * 0.5,
          i === 2 ? 1 : 0.7,
          i === 2 ? 0 : 9,
        ],
        [d + 0.25, 540, 940, 0.13, 22, 0, 10],
      ),
    },
  )
  fx('pop', a, 0.19)
}
art(
  'where',
  7.43,
  9.12,
  779,
  1230,
  220,
  220,
  dot(110, 110, 108, g) + tt(110, 170, 169, '?', white, 700, 'middle'),
  { effect: 'Pop', exit: 'Shrink', loop: 'Float', amount: 12, period: 1.55 },
)
fx('type', 6.94, 0.08)
// 03. Branded reset. Camera flies through the pile of messages.
box(9.16, 13.7, 540, 960, 1080, 1920, white, 0, { effect: 'Iris' })
fx('sweep', 8.97, 0.23)
const ribbons = seq(17, (i) =>
  path(
    `M-100 ${690 + i * 24} C260 ${90 + i * 22} 660 ${1120 - i * 12} 1330 ${230 + i * 27}`,
    g,
    i === 8 ? 13 : 2.8,
  ),
)
for (let i = 0; i < 2; i++)
  art('silk', 9.17, 13.74, 540, 960, 1260, 1100, ribbons, {
    effect: 'Fade',
    keys: keys(
      [0, 540, 950, 0.32, 25, 0],
      [0.5, 540, 950, 1.3, i ? 161 : -19, 0.66],
      [1.48, 540, i ? 64 : 1660, 1.1, i ? 192 : 12, 0.75],
      [4.53, 540, i ? 110 : 1720, 1.23, i ? 182 : 2, 0.93],
    ),
  })
photo('ektazept', 9.44, 13.74, 540, 910, 931, 204, {
  effect: 'Defocus',
  keys: keys(
    [0, 540, 980, 1.5],
    [0.6, 540, 910],
    [1.14, 540, 910],
    [1.85, 540, 685, 0.74],
    [4.22, 540, 674, 0.74],
  ),
})
headline('simple', 10.88, 13.72, 969, 'Simple by', 152)
headline('design', 11.14, 13.72, 1131, 'design.', 172, g)
fx('stamp', 9.89, 0.12)
swipe(13.67)
// 04. Order number 042 changes hands through a mobile order screen.
const mesh =
  `<defs><radialGradient id="haze" cx=".2" cy=".65" r=".75"><stop stop-color="#a5dfff"/><stop offset=".62" stop-color="#cbd4ff"/><stop offset="1" stop-color="#f4f5ff"/></radialGradient></defs>` +
  rect(0, 0, 1080, 1920, 0, 'url(#haze)')
art('daylight', 13.68, 20.7, 540, 960, 1080, 1920, mesh)
headline('one-tap', 13.78, 20.7, 258, 'One tap.', 148, g)
const phone =
  rect(0, 0, 670, 1160, 96, ink) +
  rect(9, 9, 652, 1142, 87, '#657290') +
  rect(15, 15, 640, 1130, 82, white) +
  rect(235, 37, 200, 47, 28, ink) +
  tt(59, 73, 24, '3:18') +
  seq(4, (i) => rect(540 + 12 * i, 69 - 5 * i, 9, 6 + 5 * i, 3, ink)) +
  petal(75, 162, 28, '#ff6940') +
  tt(116, 176, 39, 'Flora') +
  tt(602, 170, 23, 'ORDERS', blue, 700, 'end', 2) +
  tt(56, 271, 61, 'Order #042') +
  tt(56, 326, 33, 'Today by 4:00 PM', '#52618b', 400) +
  tt(56, 747, 43, 'Coral roses') +
  tt(604, 747, 32, '× 12', ink, 700, 'end') +
  tt(56, 805, 31, 'Deliver to', '#72809d', 400) +
  tt(56, 862, 43, 'Colombo 03') +
  rect(215, 1104, 240, 10, 5, ink)
art('flora-mobile', 13.69, 20.7, 540, 962, 670, 1160, phone, {
  shadow: true,
  radius: 96,
  keys: keys([0, 540, 1490, 0.63, -14, 0, 16], [0.57, 540, 962]),
})
photo('macro', 14.2, 20.7, 540, 906, 558, 302, { radius: 32, effect: 'Fade' })
const confirm =
  rect(0, 0, 562, 112, 54, blue) +
  tt(281, 71, 39, 'Confirm order', white, 700, 'middle')
art('confirm', 14.23, 15.44, 540, 1365, 562, 112, confirm, {
  effect: 'Rise',
  keys: keys([0, 540, 1365], [1, 540, 1365], [1.18, 540, 1365, 0.89]),
})
art(
  'confirmed',
  15.44,
  20.7,
  540,
  1365,
  562,
  112,
  rect(0, 0, 562, 112, 54, '#daf8eb') +
    check(152, 56, 28) +
    tt(330, 70, 39, 'Confirmed', '#037255', 700, 'middle'),
  { effect: 'Pop' },
)
put('Pointer', 14.45, 16.13, {
  x: 973,
  y: 1510,
  color: purple,
  text: '',
  clickAt: 0.97,
  width: 108,
  exit: 'Shrink',
  keys: keys(
    [0, 980, 1570, 0.75],
    [0.86, 670, 1362],
    [1.15, 670, 1362],
    [1.62, 811, 1478],
  ),
})
fx('click', 15.41, 0.27)
fx('pop', 15.52, 0.15)
box(16.14, 20.7, 540, 960, 1080, 2010, '#09133477', 0, {
  effect: 'Fade',
  keys: keys([0, 540, 965, 1, 0, 0], [0.53, 540, 965, 1, 0, 0.5]),
})
function receipt(name, a, b, y, top, line, tilt) {
  art(
    name,
    a,
    b,
    540,
    y,
    866,
    167,
    rect(0, 0, 866, 167, 44, white) +
      check(86, 84, 42) +
      tt(159, 67, 28, top, '#516492', 700, 'start', 2) +
      tt(159, 126, 48, line) +
      tt(810, 64, 26, 'now', '#7d88a6', 400, 'end'),
    {
      radius: 44,
      shadow: true,
      effect: 'Pop',
      keys: keys(
        [0, 540, y + 110, 0.9, tilt * 2],
        [0.48, 540, y, 1, tilt],
        [b - a, 540, y - 25, 1.02, tilt * 0.7],
      ),
    },
  )
  fx('notify', a, 0.13)
}
receipt('team', 16.63, 20.7, 669, 'FLOWER STUDIO', 'Team updated', -3)
const roads =
  seq(12, (i) => path(`M${i * 112 - 300} 0l310 608`, '#ffffff', 20)) +
  seq(6, (i) => path(`M0 ${i * 125 + 20}l910 -315`, '#ffffff', 14))
const route = path('M155 307 L330 244 L417 358 L701 248 L653 142', blue, 14)
art(
  'delivery-map',
  17.62,
  20.7,
  540,
  1078,
  858,
  510,
  `<clipPath id="crop">${rect(0, 0, 858, 510, 45)}</clipPath><g clip-path="url(#crop)">${rect(0, 0, 858, 510, 45, '#e4ebfb') + path('M0 0 L83 0 L143 510 H0Z', '#91d6ff') + roads + route + dot(155, 307, 24) + dot(155, 307, 11, white) + dot(653, 142, 32, g) + dot(653, 142, 12, white) + rect(0, 393, 858, 130, 0, white) + tt(53, 467, 41, 'Driver on the way') + tt(805, 467, 36, 'Colombo 03', blue, 700, 'end')}</g>`,
  { effect: 'Rise', shadow: true, radius: 45 },
)
art(
  'live-pin',
  18,
  20.7,
  266,
  1130,
  78,
  78,
  dot(39, 39, 38, ink) + path('M22 44 L55 21 L45 58 L37 43 Z', white),
  {
    effect: 'Pop',
    ease: 'Linear',
    keys: keys(
      [0, 266, 1130],
      [0.51, 441, 1067],
      [0.91, 528, 1181],
      [1.89, 812, 1071],
      [2.28, 764, 965],
    ),
  },
)
fx('sweep', 17.66)
fx('lock', 20.27, 0.14)
swipe(20.64)
// 05. Colombo to the cloud. Concentric stamps contract into a desktop window.
art('daylight', 20.64, 27.53, 540, 960, 1080, 1920, mesh)
const island = path(
  'M178 28 C234 62 220 113 258 160 C280 199 307 242 322 321 Q352 408 284 444 Q216 491 153 492 Q89 479 74 402 L58 321 L66 228 L100 150 L113 101 L145 72 L126 45 L168 48 L150 24 Z',
  g,
)
art(
  'colombo',
  20.69,
  22.47,
  540,
  789,
  380,
  530,
  island + dot(86, 353, 29, white) + dot(86, 353, 14, ink),
  {
    effect: 'Pop',
    exit: 'Shrink',
    keys: keys([0, 540, 749, 1.07], [1.7, 540, 760, 1.2]),
  },
)
label(20.73, 22.5, 325, 'BUILT IN', blue, { exit: 'Fade' })
headline('origin', 20.81, 22.47, 1202, 'Sri Lanka.', 167, ink, { exit: 'Lift' })
fx('pop', 20.94)
const dash =
  rect(0, 0, 940, 654, 36, white) +
  rect(0, 0, 940, 72, 33, '#f5f7fd') +
  seq(3, (i) => dot(38 + i * 28, 36, 8, ['#ff7868', '#ffc046', '#51d29d'][i])) +
  tt(470, 46, 25, 'studio   /   orders', '#617096', 600, 'middle') +
  petal(62, 137, 29, '#ff6940') +
  tt(104, 151, 40, 'Flora') +
  tt(891, 149, 28, 'Friday', ink, 700, 'end') +
  rect(38, 201, 507, 388, 29, ink) +
  tt(76, 281, 34, 'Weekly orders', white) +
  tt(76, 373, 86, '128', white) +
  seq(7, (i) =>
    rect(
      77 + i * 62,
      540 - [50, 80, 57, 112, 84, 148, 185][i],
      40,
      [50, 80, 57, 112, 84, 148, 185][i],
      10,
      i === 6 ? '#9dffcb' : '#436aff',
    ),
  ) +
  tt(592, 257, 29, 'Deliveries') +
  seq(
    4,
    (i) =>
      check(616, 324 + i * 71, 20, i < 3 ? green : '#94a9ce') +
      tt(653, 335 + i * 71, 27, 'Order #0' + (42 - i), ink, 600),
  )
art('dashboard', 22.21, 27.49, 540, 937, 940, 654, dash, {
  effect: 'Zoom',
  shadow: true,
  radius: 35,
  keys: keys(
    [0, 540, 915, 0.8, -8],
    [0.81, 540, 918, 0.98, -3],
    [1.81, 540, 923, 0.98, 0],
    [2.42, 485, 889, 0.91, -6],
    [5.3, 470, 820, 0.89, -4],
  ),
})
label(22.37, 23.62, 271, 'E K T A Z E P T     /     SaaS')
label(23.62, 27.44, 271, 'E K T A Z E P T     /     D E V')
for (const [i, t] of [
  'Cloud software.',
  'Websites.',
  'Custom apps.',
].entries()) {
  const a = [22.26, 23.61, 24.72][i],
    b = [23.62, 24.73, 27.54][i]
  headline('service-' + i, a, b, 442, t, i === 0 ? 116 : 134, ink, {
    effect: 'Defocus',
    exit: 'Lift',
  })
  fx('pop', a, 0.115)
}
art(
  'web-store',
  23.65,
  27.5,
  696,
  1105,
  538,
  534,
  rect(0, 0, 538, 534, 36, '#fff9ef') +
    petal(59, 69, 27, '#ff6541') +
    tt(98, 82, 40, 'Flora') +
    tt(487, 77, 26, 'SHOP', ink, 700, 'end') +
    tt(38, 455, 38, 'The Coral Edit') +
    tt(39, 496, 25, 'Same-day delivery', ink, 400) +
    dot(467, 461, 34, blue) +
    path('M452 461h29m-13 -13l13 13 -13 13', white, 5),
  { radius: 36, shadow: true, effect: 'Rise' },
)
photo('macro', 23.65, 27.5, 696, 1099, 471, 281, { radius: 20, effect: 'Rise' })
art(
  'status-chip',
  24.85,
  27.51,
  306,
  1422,
  487,
  133,
  rect(0, 0, 487, 133, 64, blue) +
    check(70, 67, 33) +
    tt(125, 82, 42, 'Order synced', white),
  {
    effect: 'Pop',
    radius: 64,
    shadow: true,
    loop: 'Float',
    amount: 8,
    period: 2,
  },
)
// 06. Exploded glass tiles. Orbit guides and service callouts travel separately.
fx('sweep', 27.17, 0.26)
art(
  'night',
  27.16,
  31.95,
  540,
  960,
  1080,
  1920,
  rect(0, 0, 1080, 1920, 0, 'url(#dark)') +
    seq(22, (i) => path(`M0 ${100 * i}h1080`, '#ffffff09', 2)) +
    seq(12, (i) => path(`M${i * 100} 0v1920`, '#ffffff09', 2)),
  { effect: 'Iris' },
)
art(
  'orbit-lines',
  27.56,
  31.95,
  540,
  894,
  1180,
  1180,
  seq(
    4,
    (i) =>
      `<circle cx="590" cy="590" r="${354 + 63 * i}" fill="none" stroke="#95bfff" opacity=".5" stroke-width="2" stroke-dasharray="11 18"/>`,
  ) +
    dot(590, 110, 10, white) +
    dot(590, 1070, 10, white),
  { loop: 'Spin', period: 22, effect: 'Fade' },
)
label(27.67, 31.95, 256, 'I N F R A S T R U C T U R E', '#a4c8ff')
headline('infra', 27.69, 31.95, 411, 'Cloud &amp; IT.', 139, white)
const tile = path(
  'M29 151 Q0 129 39 114 L274 15 Q325 -4 365 15 L602 114 Q641 134 605 161 L363 276 Q320 296 276 276 Z',
  'url(#glass)',
)
for (let i = 0; i < 3; i++) {
  const y = 1140 - 149 * i
  art(
    'stack-' + i,
    27.66 + i * 0.19,
    31.92,
    540,
    y,
    646,
    331,
    `<g transform="translate(0 33)">${tile}</g>` +
      tile +
      path('M20 141 L281 272 Q321 294 363 273 L617 143', '#b6faff', 4) +
      seq(3, (j) => dot(483 + 30 * j, 233 - 14 * j, 6, '#94ffdb')) +
      (i === 2
        ? path(
            'M239 160 H399 C455 156 460 94 400 91 C382 40 295 42 273 90 C212 81 184 141 239 160',
            white,
          )
        : ''),
    {
      effect: 'Pop',
      keys: keys(
        [0, 540, 1190, 0.68, -11],
        [0.61, 540, y],
        [2.1, 540, y - 28],
        [3.45, 540, 1000 - i * 85],
        [3.8, 540, y],
      ),
    },
  )
  fx('pop', 27.73 + i * 0.19, 0.105)
}
for (const [i, t] of ['Networking', 'Security', 'IT support'].entries()) {
  const [x, y] = [
    [285, 663],
    [798, 962],
    [313, 1319],
  ][i]
  art(
    'pill-' + i,
    28.23 + i * 0.92,
    31.89,
    x,
    y,
    398,
    109,
    rect(0, 0, 398, 109, 55, white) +
      check(57, 55, 28) +
      tt(104, 69, 43, t, ink),
    {
      effect: 'Pop',
      loop: 'Float',
      period: 2.5,
      amount: 8,
      radius: 55,
      shadow: true,
    },
  )
  fx('lock', 28.25 + i * 0.92, 0.12)
}
// 07. Feedback turns into a change.
photo('florist', 31.74, 36.15, 540, 960, 1080, 1920, {
  effect: 'Slide',
  keys: keys([0, 540, 960, 1.03], [4.4, 494, 997, 1.15]),
})
shade(31.84, 36.15)
fx('sweep', 31.64, 0.2)
art(
  'feedback',
  32.32,
  35.99,
  438,
  1098,
  720,
  146,
  rect(0, 0, 720, 146, 48, white) +
    petal(78, 72, 40, '#fb7246') +
    tt(146, 89, 45, 'Can we add gift notes?'),
  { effect: 'Pop', exit: 'Lift' },
)
fx('pop', 32.32, 0.21)
art(
  'response',
  33.66,
  36.04,
  666,
  1290,
  654,
  143,
  rect(0, 0, 654, 143, 48, blue) +
    check(74, 71, 36) +
    tt(143, 88, 48, 'Gift notes added.', white),
  { effect: 'Pop', exit: 'Fade' },
)
fx('notify', 33.65, 0.15)
// 08. Fulfil the promise.
photo('handoff', 36, 40.99, 540, 960, 1080, 1920, {
  effect: 'Fade',
  keys: keys([0, 540, 938, 1.23], [4.91, 540, 960]),
})
shade(36.05, 40.99, 1)
headline('arrival-time', 36.35, 40.92, 296, '3:58 PM', 166, white, {
  effect: 'Defocus',
  exit: 'Fade',
})
art(
  'arrived',
  38.06,
  40.98,
  540,
  1276,
  636,
  147,
  rect(0, 0, 636, 147, 74, white) +
    check(83, 74, 45) +
    tt(162, 95, 58, 'Delivered.') +
    petal(552, 74, 41, '#fa6848'),
  { effect: 'Pop', exit: 'Shrink' },
)
fx('notify', 38.05, 0.2)
// 09. Brand lockup. Both original PNGs retain their unmodified pixels.
swipe(40.84)
box(40.86, 45, 540, 960, 1080, 1920, white)
for (let i = 0; i < 2; i++)
  art('silk', 40.86, 45, 540, 960, 1260, 1100, ribbons, {
    keys: keys(
      [0, 540, i ? 55 : 1825, 1.3, i ? 187 : -8, 0.84],
      [4.1, 540, i ? 4 : 1750, 1.15, i ? 176 : 4, 0.67],
    ),
  })
photo('lockup', 40.92, 45, 540, 716, 981, 217, {
  effect: 'Defocus',
  keys: keys([0, 540, 692, 1.18], [0.55, 540, 716], [4, 540, 716, 1.018]),
})
headline('cta', 41.31, 45, 957, 'Let’s talk.', 119, ink)
art(
  'contact',
  41.72,
  45,
  540,
  1164,
  760,
  116,
  rect(0, 0, 760, 116, 58, blue) +
    tt(349, 76, 50, 'ektazept.vercel.app', white, 700, 'middle') +
    path('M632 76 L674 34 M637 34 H674 V71', white, 7),
  { effect: 'Rise' },
)
label(41.82, 45, 1298, 'ektazept@outlook.com', ink, { size: 44 })
fx('stamp', 41.21, 0.15)
// 10. Private narration and word timing.
const timed = JSON.parse(fs.readFileSync(root + 'script.json'))
if (!fs.existsSync(root + 'timing.json'))
  throw Error('Missing narration timing')
else {
  const cues = JSON.parse(fs.readFileSync(root + 'timing.json'))
  for (const [i, [start, slot, text]] of timed.entries()) {
    const src = root + 'narration-' + i + '.wav'
    const duration = +probe(src).format.duration
    if (duration > slot + 0.07) throw Error('Retiming needed for line ' + i)
    put('Audio', start, start + duration, {
      src,
      text,
      transcript: text,
      bus: 'Voice',
    })
    for (const item of cues[i]) {
      const { a, b, words, times } = item
      const dark = [0, 5, 6, 7].includes(i)
      const size = Math.min(51, Math.round(1410 / words.length))
      put('Caption', a, b, {
        text: words,
        times,
        group: words.split(' ').length,
        screen: true,
        y: i === 3 ? 1630 : i === 2 ? 1370 : 1552,
        size,
        weight: 600,
        color: dark ? white : ink,
        highlight: blue,
        accent: white,
      })
    }
  }
}
const project = {
  ...blank,
  name: 'Ektazept — By Four',
  assetScope: 'ektazept',
  seconds: 45,
  bg: white,
  dots: false,
  layers,
}
export default withBackgroundMusic(project, root + 'bed-friday.wav')
