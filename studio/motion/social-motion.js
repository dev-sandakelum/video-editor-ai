import { blank, layer, round } from '../system/model.js'

export const socialScenes = [
  'Metrics',
  'Fan',
  'Spotlight',
  'Steps',
  'Select',
  'Split',
  'Quote',
  'Orbit',
  'Search',
]
const navy = '#071e58',
  blue = '#0962eb',
  ice = '#a3f5ff',
  white = '#ffffff'
const glass = 'linear-gradient(145deg,#61cfff,#126bf3 58%,#0c3fc2)'
const frost = 'linear-gradient(150deg,#fff,#c1f6ff)'
const night =
  'radial-gradient(ellipse at 108% 95%,#22aaff 0%,#1554bd 41%,#06194c 91%)'
const day =
  'radial-gradient(ellipse at 45% 107%,#95d8ff,#e4f5ff 41%,#ffffff 85%)'

// All staging is in local seconds. Every clip ends on the same cut frame.
export function socialScene(
  name,
  at = 0,
  { brand = 'Relay', font = 'Inter', accent = blue, background = true } = {},
) {
  const index = socialScenes.indexOf(name)
  if (index < 0) throw Error('Unknown social scene: ' + name)
  const dark = index % 2 === 0,
    ink = dark ? white : navy,
    pop = dark ? ice : accent
  const clips = []
  function add(type, delay, options) {
    const start = round(at + delay)
    const item = layer(type, start, {
      duration: round(round(at + 4) - start),
      shadow: false,
      exit: 'None',
      effect: 'Rise',
      ...options,
    })
    clips.push(item)
    return item
  }
  function box(label, x, y, width, height, fill, delay = 0, opts = {}) {
    return add('Box', delay, {
      text: label,
      x,
      y,
      width,
      height,
      fill,
      radius: 38,
      ...opts,
    })
  }
  function text(str, x, y, size, delay = 0, opts = {}) {
    return add('Text', delay, {
      text: str,
      x,
      y,
      font,
      size,
      color: ink,
      weight: 590,
      tracking: -size * 0.047,
      ...opts,
    })
  }
  function title(str, y, size, delay, opts = {}) {
    return text(str, 540, y, size, delay, {
      weight: 760,
      color: pop,
      gradient: true,
      endColor: dark ? '#e5fffa' : '#16b5ed',
      effect: 'Defocus',
      ...opts,
    })
  }
  function icon(icon, x, y, width, delay, opts = {}) {
    return add('Icon', delay, {
      icon,
      text: icon,
      x,
      y,
      width,
      fill: 'transparent',
      color: ink,
      effect: 'Pop',
      ...opts,
    })
  }
  function spark(x, y, size, delay) {
    return text('✦', x, y, size, delay, {
      font: 'System',
      width: size * 1.5,
      color: pop,
      effect: 'Pop',
      keys: [
        { t: 0.8, angle: 70, scale: 0.74 },
        { t: 1.6, angle: 175, scale: 1.2 },
        { t: 3, angle: 270, scale: 0.8 },
      ],
    })
  }
  function cursor(x, y, hit) {
    const d = hit - 0.8
    add('Control', d, {
      text: 'Click',
      glyph: 'Arrow',
      width: 112,
      x,
      y,
      color: dark ? white : accent,
      effect: 'Fade',
      keys: [
        { t: 0, x: x + 290, y: y + 355, angle: 16 },
        { t: 0.68, x, y },
        { t: 0.8, scale: 0.76 },
        { t: 1, scale: 1.06 },
        { t: 1.5, y: y + 42, x: x + 28 },
      ],
    })
  }
  function pill(str, x, y, delay, angle = 0) {
    text(str, x, y, 42, delay, {
      width: 295,
      pad: 24,
      fill: frost,
      shadow: true,
      color: navy,
      radius: 60,
      angle,
      effect: 'Pop',
      keys: [
        { t: 1, y: y - 24, angle: angle + 4 },
        { t: 2.4, y: y + 10, angle: angle - 2 },
      ],
    })
  }
  function halo(x, y, w, delay) {
    add('Image', delay, {
      src: 'assets/visuals/nova-sphere.svg',
      text: 'Glass bubble',
      x,
      y,
      width: w,
      radius: 0,
      opacity: 0.27,
      blur: 5,
      effect: 'Fade',
      keys: [
        { t: 1.6, x: x - 60, y: y - 80, scale: 1.16 },
        { t: 3.8, x: x + 50, y: y - 130 },
      ],
    })
  }
  if (background)
    box('Backdrop', 540, 960, 1080, 1920, dark ? night : day, 0, {
      effect: 'None',
      radius: 0,
    })
  if (name === 'Metrics') {
    halo(934, 385, 530, 0)
    halo(64, 1755, 450, 0.09)
    text('Your inbox,', 540, 505, 139, 0.03)
    title('sorted.', 675, 172, 0.28)
    const metrics = [
      ['New requests', 24],
      ['Assigned', 18],
      ['In review', 5],
      ['Urgent', 1],
    ]
    metrics.forEach(([label, to], i) => {
      const x = 324 + (i % 2) * 430,
        y = 998 + Math.floor(i / 2) * 264,
        d = 0.53 + i * 0.16
      box(
        label,
        x,
        y,
        400,
        234,
        i === 3 ? frost : 'linear-gradient(130deg,#ffffff44,#81d9ff18)',
        d,
        { effect: 'Pop' },
      )
      add('Counter', d + 0.08, {
        x,
        y: y - 34,
        size: 96,
        width: 332,
        weight: 800,
        pad: 0,
        text: '',
        to,
        speed: 2.2,
        color: i === 3 ? navy : white,
        fill: 'transparent',
      })
      text(label, x, y + 66, 36, d + 0.14, {
        width: 390,
        color: i === 3 ? navy : white,
        tracking: -1,
      })
    })
  }
  if (name === 'Fan') {
    text('One tap.', 540, 496, 150, 0.04)
    title('Three actions.', 652, 120, 0.25)
    ;['Mail', 'Check', 'Chat'].forEach((glyph, i) => {
      const side = i - 1,
        x = 540 + side * 257,
        y = 1040 + Math.abs(side) * 38
      icon(glyph, x, y, 274, 0.42 + i * 0.11, {
        fill: glass,
        shadow: true,
        color: white,
        radius: 62,
        angle: side * 13,
        keys: [
          { t: 0, x: 540, y: 1120, angle: 0, scale: 0.52 },
          { t: 0.68, x: x + side * 30, y: y - 28, angle: side * 18 },
          { t: 1.08 },
          { t: 2.35, y: y - 34, angle: side * 10 },
          { t: 3.4 },
        ],
      })
      text(['Read', 'Assign', 'Reply'][i], x, 1370, 46, 1 + i * 0.15, {
        width: 248,
        weight: 700,
      })
    })
  }
  if (name === 'Spotlight') {
    for (const [i, y] of [575, 830, 1120].entries()) {
      const right = i !== 1,
        x = right ? 959 : 123
      box(
        'Light trail',
        x,
        y,
        290,
        5,
        'linear-gradient(' + (right ? 90 : 270) + 'deg,transparent,#a3f5ff)',
        0.16 + i * 0.25,
        {
          angle: -6,
          effect: 'Fade',
          keys: [
            { t: 0, x: right ? -230 : 1310 },
            { t: 0.88 },
            { t: 2.2, opacity: 0.25 },
            { t: 3 },
          ],
        },
      )
      spark(x, y, 86, 0.83 + i * 0.25)
    }
    text('Stay in', 540, 718, 169, 0.08)
    title('sync.', 914, 219, 0.32)
    text('See updates as they happen.', 540, 1170, 53, 0.62, {
      weight: 420,
      tracking: -1,
    })
    pill('Live feed', 540, 1395, 1.06, -4)
  }
  if (name === 'Steps') {
    ;['Watch', 'the work', 'move.'].forEach((s, i) =>
      text(s, 540, 495 + i * 153, 143, 0.13 * i, {
        align: 'left',
        width: 870,
        weight: 720,
        color: i === 2 ? accent : ink,
      }),
    )
    spark(627, 776, 105, 0.65)
    ;[1, 2, 3, 3, 4, 5, 7].forEach((n, i) => {
      const h = n * 83,
        x = 90 + i * 150,
        d = 0.56 + i * 0.14
      box(
        'Progress ' + (i + 1),
        x,
        1510 - h / 2,
        142,
        h,
        'linear-gradient(165deg,#279aff,#1771ff38 80%,#ffffff12)',
        d,
        {
          radius: 15,
          effect: 'Fade',
          keys: [
            { t: 0, height: 2, y: 1509 },
            { t: 0.72, height: h + 28, y: 1496 - h / 2 },
            { t: 1 },
            { t: 2.25, height: h * 1.09, y: 1510 - h * 0.545 },
          ],
        },
      )
    })
    icon('Check', 990, 843, 114, 2.05, { fill: accent, color: white })
  }
  if (name === 'Select') {
    pill('Draft', 278, 515, 0.08, -10)
    pill('Review', 803, 590, 0.24, 9)
    pill('Send', 337, 1410, 0.55, 7)
    text('Set the next step.', 540, 775, 68, 0.22, { weight: 440 })
    const frame = (x, y) => [
      { t: 0, x: 540, y: 985, scale: 0.1 },
      { t: 0.68, x, y },
      { t: 0.8, x, y, scale: 0.75 },
      { t: 1, x, y, scale: 1.08 },
    ]
    box('Selection edge', 540, 985, 820, 229, ice, 0.52, {
      effect: 'Fade',
      radius: 5,
      keys: [
        { t: 0, width: 1 },
        { t: 0.68 },
        { t: 0.8, scale: 0.96 },
        { t: 1 },
      ],
    })
    box(
      'Selection fill',
      540,
      985,
      810,
      219,
      'linear-gradient(100deg,#123e92,#307fd7)',
      0.52,
      {
        effect: 'Fade',
        radius: 2,
        keys: [
          { t: 0, width: 1 },
          { t: 0.68 },
          { t: 0.8, scale: 0.96 },
          { t: 1 },
        ],
      },
    )
    text('Approve', 540, 980, 156, 0.52, {
      weight: 750,
      keys: [{ t: 0.68 }, { t: 0.8, scale: 0.96 }, { t: 1 }],
    })
    for (const x of [130, 950])
      for (const y of [871, 1099])
        box('Handle', x, y, 24, 24, white, 0.52, {
          radius: 2,
          effect: 'Fade',
          keys: frame(x, y),
        })
    cursor(954, 1120, 1.32)
    text('Ready to send', 540, 1220, 50, 1.46, { color: ice })
  }
  if (name === 'Split') {
    text('Auto', 367, 718, 198, 0.1, {
      width: 625,
      weight: 780,
      keys: [{ t: 0, x: -250 }, { t: 0.64, x: 396 }, { t: 0.94 }],
    })
    title('pilot.', 948, 198, 0.26, {
      x: 692,
      width: 670,
      keys: [{ t: 0, x: 1330 }, { t: 0.64, x: 666 }, { t: 0.94 }],
    })
    spark(717, 638, 118, 0.78)
    spark(821, 556, 66, 0.98)
    icon('Settings', 186, 958, 128, 1, {
      fill: glass,
      color: white,
      radius: 31,
      angle: -9,
      keys: [
        { t: 1, angle: 36, y: 934 },
        { t: 2.7, angle: 81 },
      ],
    })
    text('Let routine tasks run on their own.', 540, 1246, 54, 1.12, {
      width: 785,
      weight: 450,
      tracking: -1,
    })
  }
  if (name === 'Quote') {
    ;[
      [47, 364],
      [1050, 1380],
      [194, 1720],
    ].forEach(([x, y], i) =>
      text('“', x, y, 520, 0, {
        width: 500,
        color: ice,
        opacity: 0.45,
        blur: 16,
        angle: i * 55,
        effect: 'Fade',
        keys: [
          { t: 2, x: x + 70, y: y - 100, angle: i * 55 + 24 },
          { t: 4, y: y - 5, angle: i * 55 + 40 },
        ],
      }),
    )
    text('“', 263, 747, 306, 0.12, { color: ice, width: 300, effect: 'Pop' })
    ;['Less time', 'chasing replies.', 'More time', 'for people.'].forEach(
      (s, i) =>
        text(s, 582, 791 + i * 113, 92, 0.27 + i * 0.23, {
          width: 793,
          align: 'left',
          color: i === 3 ? ice : ink,
          weight: i % 2 ? 720 : 405,
        }),
    )
    box('Underline', 401, 1226, 430, 10, ice, 1.25, {
      effect: 'Slide',
      angle: -2,
    })
  }
  if (name === 'Orbit') {
    text('One team.', 540, 463, 142, 0.05)
    title('Everywhere.', 619, 130, 0.24)
    add('Image', 0.37, {
      src: 'assets/visuals/relay-globe.svg',
      text: 'Network globe',
      width: 578,
      x: 540,
      y: 1110,
      radius: 300,
      shadow: true,
      effect: 'Pop',
      keys: [
        { t: 0, angle: -16 },
        { t: 3.55, angle: 12 },
      ],
    })
    ;['LK', 'UK', 'JP', 'IN', 'US', 'AU'].forEach((s, i) => {
      const d = 0.52 + i * 0.11
      const keys = Array.from({ length: 18 }, (_, j) => {
        const t = round(((3.92 - d) * j) / 17),
          a = (i * Math.PI) / 3 + (d + t) * 0.49
        return {
          t,
          x: 540 + 376 * Math.cos(a),
          y: 1110 + 349 * Math.sin(a),
          scale: 0.92 + 0.15 * Math.sin(a),
        }
      })
      text(s, keys[0].x, keys[0].y, 38, d, {
        ease: 'Linear',
        width: 124,
        pad: 19,
        radius: 75,
        color: i % 2 ? navy : white,
        fill: i % 2 ? white : navy,
        weight: 740,
        shadow: true,
        effect: 'Pop',
        keys,
      })
    })
  }
  if (name === 'Search') {
    halo(1010, 323, 620, 0)
    halo(55, 1640, 445, 0.1)
    text('What will', 540, 626, 136, 0.03)
    text('you build', 540, 784, 136, 0.2)
    title('next?', 958, 179, 0.37)
    const press = [{ t: 2.4 }, { t: 2.52, scale: 0.94 }, { t: 2.74 }]
    box('Search', 540, 1253, 825, 152, white, 0.68, {
      radius: 90,
      shadow: true,
      keys: [{ t: 0, width: 152 }, { t: 0.52 }, ...press],
    })
    text(brand ? 'Try ' + brand : 'Get started', 491, 1253, 55, 1.17, {
      width: 570,
      align: 'left',
      effect: 'Type',
      color: navy,
    })
    icon('Search', 862, 1253, 112, 0.68, {
      fill: accent,
      color: white,
      keys: [{ t: 0, x: 540 }, { t: 0.52 }, ...press],
    })
    cursor(895, 1292, 3.2)
    spark(150, 1140, 104, 3.21)
    spark(909, 1072, 75, 3.31)
  }
  if (brand)
    text(brand, 540, 1678, 54, 0.16, {
      weight: 820,
      tracking: -3,
      effect: 'Fade',
    })
  return clips
}
export function socialReel(options) {
  return {
    ...blank,
    name: 'Relay · SaaS motion',
    seconds: socialScenes.length * 4,
    dots: false,
    layers: socialScenes.flatMap((name, i) =>
      socialScene(name, i * 4, options),
    ),
  }
}
