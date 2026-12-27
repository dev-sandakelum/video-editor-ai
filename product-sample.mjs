import { blank, layer, sound } from './model.mjs'
import voice from './examples/product-voice.json' with { type: 'json' }

// Each shot overlaps its predecessor by 12 frames for the incoming mask.
export function productShowcase({ withVoice = true, withSound = true } = {}) {
  const layers = []
  const shot = (
    shot,
    start,
    duration,
    color,
    backdrop,
    effect = 'None',
    extra = {},
  ) =>
    layers.push(
      layer('Product3D', start, {
        id: shot,
        shot,
        duration,
        color,
        backdrop,
        effect,
        ...extra,
      }),
    )
  const card = (
    id,
    face,
    start,
    duration,
    text,
    color,
    width,
    x,
    y,
    angle,
    extra = {},
  ) =>
    layers.push(
      layer('Card3D', start, {
        id,
        face,
        duration,
        text,
        color,
        width,
        x,
        y,
        angle,
        exit: 'Shrink',
        ...extra,
      }),
    )
  const cursor = (id, start, x, y, tx, ty, name, color, clickAt = 0.7) =>
    layers.push(
      layer('Pointer', start, {
        id,
        text: name,
        x,
        y,
        color,
        duration: 1.54,
        clickAt,
        exit: 'Fade',
        opacity: 0,
        keys: [
          { t: 0.18, x: x - 26, y: y - 18, opacity: 1 },
          { t: clickAt - 0.08, x: tx, y: ty, opacity: 1 },
          { t: 1.18, x: tx, y: ty, opacity: 1 },
          { t: 1.53, x: tx + 25, y: ty + 48, opacity: 1 },
        ],
      }),
    )
  shot('Desktop', 0, 4.4, '#2369de', '#9cd7ff', 'None', {
    keys: [
      { t: 0.5, yaw: 12, pitch: -4 },
      { t: 2.2, yaw: -6 },
      { t: 3.6, yaw: 5 },
      { t: 4.36, yaw: -46, blur: 13, scale: 1.18 },
    ],
  })
  card(
    'pass',
    'Pass',
    0.28,
    3.54,
    'Naples\nBoarding pass',
    '#ff8941',
    343,
    227,
    567,
    -9,
  )
  card(
    'sunset',
    'Photo',
    0.57,
    3.26,
    'Sunset cruise',
    '#eb6386',
    300,
    848,
    551,
    9,
    { yaw: -12 },
  )
  card(
    'action',
    'Button',
    1.07,
    2.62,
    'Plan a trip',
    '#2369de',
    434,
    546,
    1218,
    -4,
    {
      yaw: 0,
      pitch: -6,
      keys: [
        { t: 1.03, scale: 1 },
        { t: 1.15, scale: 0.9 },
        { t: 1.31, scale: 1 },
      ],
    },
  )
  cursor('tap', 1.52, 880, 1430, 636, 1224, 'Mia', '#25346a')
  shot('Phone', 4, 4.6, '#dd397d', '#ff9ec9', 'Slide')
  card(
    'yes',
    'Message',
    4.6,
    1.08,
    'Trip saved\nJust now',
    '#e3488e',
    339,
    824,
    530,
    8,
    { yaw: -15 },
  )
  card('photo', 'Photo', 6.87, 1.28, 'The coast', '#e3488e', 302, 229, 568, -8)
  shot('Gallery', 8.2, 4.6, '#704be6', '#0e1646', 'Iris', {
    keys: [
      { t: 0.47, scale: 1.04 },
      { t: 3.95, scale: 1 },
      { t: 4.56, scale: 1.7, blur: 15 },
    ],
  })
  for (const n of [-1, 1]) {
    const pass = n === 1,
      y = pass ? 1238 : 536
    card(
      pass ? 'flight' : 'album',
      pass ? 'Pass' : 'Photo',
      8.56 + (pass ? 0.14 : 0),
      pass ? 3.54 : 3.68,
      pass ? 'Naples\nBoarding pass' : 'Trip album',
      pass ? '#ff8834' : '#fb5596',
      pass ? 380 : 339,
      540 - n * 275,
      y,
      -n * 8,
      {
        yaw: n * 13,
        keys: [
          { t: 1.29 },
          {
            t: 1.86,
            x: 540,
            y: y + n * 77,
            depth: 220,
            yaw: 0,
            angle: 0,
            blur: 3,
          },
          {
            t: 2.4,
            x: 540 + n * 267,
            y: y + n * 27,
            angle: n * 7,
            yaw: -n * 13,
          },
        ],
      },
    )
  }
  cursor('map', 9.04, 886, 1237, 551, 887, 'Alex', '#6640ce')
  shot('Desk', 12.4, 7.4, '#428ced', '#b1dcff', 'Slide')
  shot('Outro', 19.4, 3.6, '#2369de', '#ffffff', 'Iris', {
    text: 'Roam\nYour trip in one place.',
  })
  if (withSound)
    for (const [name, t, volume = 0.21] of [
      ['pop', 0.28],
      ['pop', 0.57],
      ['sweep', 0.89],
      ['click', 2.22, 0.37],
      ['notify', 2.39, 0.15],
      ['sweep', 3.92, 0.36],
      ['pop', 4.61],
      ['sweep', 5.94, 0.34],
      ['lock', 7.16],
      ['sweep', 8.09, 0.34],
      ['pop', 8.58],
      ['pop', 8.7],
      ['click', 9.74, 0.36],
      ['sweep', 10.29],
      ['lock', 11.1],
      ['sweep', 12.3, 0.32],
      ['type', 13.23, 0.12],
      ['pop', 15.4],
      ['sweep', 16.62, 0.31],
      ['lock', 18.54],
      ['sweep', 19.29, 0.31],
      ['notify', 20.32, 0.14],
    ])
      layers.push(sound(name, t, volume))
  if (withVoice)
    layers.push(
      ...voice.map((v) =>
        layer(v.type, v.start, {
          ...v,
          ...(v.type === 'Caption' && v.start >= 8.2 && v.start < 12.4
            ? { color: '#ffffff', highlight: '#ffe79f', accent: '#142052' }
            : {}),
        }),
      ),
    )
  return {
    ...blank,
    name: 'Roam · Product in motion',
    seconds: 23,
    bg: '#b2ddff',
    dots: false,
    layers,
  }
}
