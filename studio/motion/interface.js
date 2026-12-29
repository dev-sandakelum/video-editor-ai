import { blank, layer, poseFields, round, sound } from '../system/model.js'

// Frame counts at 30 fps. All action times below use the local scene clock.
export const interfaceScenes = { Calendar: 73, Call: 96, Gallery: 168 }
const light = '#efedf2',
  dark = '#191a21',
  white = '#ffffff',
  ink = '#15141b',
  green = '#32df94'
export function interfaceScene(name, start = 0, options = {}) {
  if (
    !Object.hasOwn(interfaceScenes, name) ||
    !Number.isFinite(start) ||
    start < 0
  )
    throw Error('Invalid interface scene')
  const {
    withSound = true,
    backdrop = true,
    duration = interfaceScenes[name] / 30,
  } = options
  if (!Number.isFinite(duration) || duration < 1.5)
    throw Error('Allow at least 1.5 seconds')
  const end = interfaceScenes[name],
    tick = (f) => round((f * duration) / end)
  const layers = []
  // Expand sparse, absolute scene poses into complete clip-relative Nova keys.
  function put(type, from, to, props, steps = []) {
    const clip = layer(type, round(start) + tick(from), {
      ...props,
      duration: tick(to) - tick(from),
    })
    const fields = poseFields(clip)
    let state = Object.fromEntries(fields.map((k) => [k, clip[k]]))
    for (const [f, changes] of steps) {
      state = { ...state, ...changes }
      const t = round(tick(f) - tick(from))
      if (t === 0) Object.assign(clip, state)
      else if (clip.keys.at(-1)?.t === t) Object.assign(clip.keys.at(-1), state)
      else clip.keys.push({ t, ...state })
    }
    layers.push(clip)
  }
  function cue(n, f, vol = 0.24) {
    if (!withSound) return
    const fx = sound(n, round(round(start) + tick(f)), vol)
    fx.duration = Math.min(fx.duration, round(tick(end) - tick(f)))
    fx.fadeOut = Math.min(0.06, fx.duration / 2)
    layers.push(fx)
  }
  const tile = (
    a,
    b,
    text,
    x,
    y,
    width,
    height,
    radius,
    fill,
    steps = [],
    extra = {},
  ) =>
    put(
      'Tile',
      a,
      b,
      { text, x, y, width, height, radius, fill, ...extra },
      steps,
    )
  const text = (a, b, value, x, y, size, color, steps = [], extra = {}) =>
    put(
      'Text',
      a,
      b,
      {
        text: value,
        x,
        y,
        size,
        color,
        width: Math.min(1000, Math.max(100, value.length * size * 1.08)),
        weight: 600,
        ...extra,
      },
      steps,
    )
  const symbol = (a, b, glyph, x, y, width, color, steps = [], extra = {}) =>
    put(
      'Control',
      a,
      b,
      { glyph, text: glyph, x, y, width, color, ...extra },
      steps,
    )
  const rise = (f, x, y) => [
    [f, { y: y + 35, opacity: 0, blur: 12, scale: 0.86 }],
    [f + 6, { x, y, opacity: 1, blur: 0, scale: 1 }],
  ]
  const background = (fill, steps = []) => {
    if (backdrop) tile(0, end, 'Backdrop', 540, 960, 1080, 1920, 0, fill, steps)
  }
  if (name === 'Calendar') {
    const {
      weekday = 'Mon',
      month = 'Dec',
      day = '15',
      meeting = 'Design review',
      next = 'Studio time',
    } = options
    if (!/^\d{1,2}$/.test(day) || Number(day) < 1 || Number(day) > 31)
      throw Error('Invalid calendar day')
    const red = '#ff4855'
    background(light)
    background(dark, [
      [0, { opacity: 0 }],
      [40, {}],
      [48, { opacity: 1 }],
    ])
    const shell = [
      [17, { width: 80, height: 60, opacity: 0, blur: 24 }],
      [26, { width: 510, height: 510, blur: 0, opacity: 1 }],
      [32, { width: 482, height: 482 }],
      [41, {}],
      [48, { width: 654, height: 636, opacity: 0 }],
    ]
    tile(17, 48, 'Date card', 540, 960, 482, 482, 56, white, shell, {
      shadow: true,
    })
    tile(40, end, 'Agenda', 540, 960, 482, 482, 56, '#101116', [
      [40, { opacity: 0 }],
      [48, { width: 654, height: 636, radius: 49, opacity: 1 }],
      [68, {}],
      [72, { opacity: 0, blur: 13, scale: 0.78 }],
    ])
    for (const [i, value] of [weekday, month].entries()) {
      const x = 540 + (i ? 94 : -94)
      text(i * 4, end, value, x, 960, 76, i ? '#8e8d95' : red, [
        [i * 4, { y: 820, opacity: 0.24, blur: 19, scale: 1.28 }],
        [10 + i * 4, { y: 960, opacity: 1, blur: 0, scale: 1 }],
        [16, {}],
        [27, { x: 540 + (i ? 59 : -59), y: 835, scale: 0.67 }],
        [40, {}],
        [49, { x: i ? 480 : 310, y: 715, scale: 0.54 }],
        [68, {}],
        [72, { opacity: 0, y: 800, blur: 10 }],
      ])
    }
    const digits = String(day)
    ;[...digits].forEach((digit, i) => {
      const x = 540 + (i - (digits.length - 1) / 2) * 155
      text(
        23 + 3 * i,
        47,
        digit,
        x,
        1014,
        278,
        ink,
        [
          [23 + 3 * i, { y: 1120, blur: 25, opacity: 0 }],
          [30 + 3 * i, { y: 995, blur: 0, opacity: 1 }],
          [35 + 3 * i, { y: 1014 }],
          [40, {}],
          [46, { x: 395, y: 715, scale: 0.14, opacity: 0 }],
        ],
        { width: 210, weight: 650 },
      )
    })
    const enter = (f, x, y) => [
      ...rise(f, x, y),
      [67, {}],
      [
        72,
        {
          opacity: 0,
          blur: 9,
          x: 540 + (x - 540) * 0.6,
          y: 960 + (y - 960) * 0.22,
          scale: 0.7,
        },
      ],
    ]
    text(44, end, digits, 395, 715, 41, white, enter(44, 395, 715))
    for (const [i, label] of [meeting, next].entries()) {
      const y = i ? 1159 : 916,
        c = i ? '#ffd263' : '#ff728a',
        f = i ? 50 : 45
      tile(
        f,
        end,
        label,
        540,
        y,
        590,
        i ? 152 : 250,
        30,
        i ? '#443413' : '#431c2d',
        enter(f, 540, y),
      )
      tile(f, end, 'Accent', 275, y, 9, i ? 100 : 190, 5, c, enter(f, 275, y))
      text(
        f + 1,
        end,
        label,
        547.5,
        y - (i ? 28 : 68),
        42,
        c,
        enter(f + 1, 547.5, y - (i ? 28 : 68)),
        { align: 'left', width: 475 },
      )
      text(
        f + 2,
        end,
        i ? '11:00 – 11:30' : 'Starts now',
        485,
        y + (i ? 29 : -14),
        34,
        c,
        enter(f + 2, 485, y + (i ? 29 : -14)),
        { width: 350, align: 'left', weight: 400 },
      )
    }
    ;['A', 'S', 'J'].forEach((letter, i) => {
      const x = 342 + i * 57
      tile(
        49 + i,
        end,
        'Guest ' + letter,
        x,
        978,
        65,
        65,
        34,
        ['#fa6868', '#e5974b', '#5871f4'][i],
        enter(49 + i, x, 978),
      )
      text(49 + i, end, letter, x, 978, 30, white, enter(49 + i, x, 978))
    })
    const press = [
      [51, { opacity: 0, scale: 0.65 }],
      [58, { opacity: 1, scale: 1 }],
      [64, {}],
      [66, { scale: 0.82 }],
      [68, { scale: 1.05 }],
      [72, { x: 540, y: 960, opacity: 0 }],
    ]
    tile(51, end, 'Join button', 730, 980, 146, 68, 36, '#fc5376', press)
    tile(68, end, 'Join transition', 730, 980, 146, 68, 36, '#15ba70', [
      [68, { opacity: 0 }],
      [
        72,
        {
          x: 540,
          y: 960,
          width: 396,
          height: 104,
          radius: 52,
          opacity: 0.8,
          blur: 6,
        },
      ],
    ])
    text(51, end, 'Join', 730, 978, 31, white, press)
    symbol(51, end, 'Arrow', 1000, 1210, 74, ink, [
      [51, { opacity: 0, blur: 12 }],
      [59, { x: 770, y: 1005, opacity: 1, blur: 0 }],
      [64, { x: 744, y: 985 }],
      [66, { scale: 0.72 }],
      [69, { scale: 1 }],
      [72, { opacity: 0 }],
    ])
    cue('sweep', 13)
    cue('pop', 26)
    cue('lock', 43)
    cue('click', 66)
  }
  if (name === 'Call') {
    background(dark)
    background(light, [
      [0, { opacity: 0 }],
      [86, {}],
      [95, { opacity: 1 }],
    ])
    const join = [
      [0, { opacity: 0.8, scale: 0.86, blur: 6 }],
      [7, { opacity: 1, scale: 1.05, blur: 0 }],
      [12, { scale: 1 }],
      [22, {}],
      [26, { scale: 0.92 }],
      [30, { opacity: 0, scale: 0.76, blur: 8 }],
    ]
    tile(0, 31, 'Voice button', 540, 960, 460, 120, 62, '#15ba70', join)
    text(0, 31, 'Join voice', 540, 958, 42, white, join)
    for (const [i, glyph] of ['Mic', 'MessageCircle'].entries()) {
      const x = i ? 868 : 212
      tile(
        0,
        31,
        'Round button',
        x,
        960,
        116,
        116,
        60,
        i ? '#585965' : white,
        join,
      )
      symbol(0, 31, glyph, x, 960, 51, i ? white : dark, join)
    }
    const panel = [
      [26, { width: 460, height: 112, radius: 58, opacity: 0 }],
      [33, { width: 888, height: 145, radius: 36, opacity: 1 }],
      [47, { y: 1105, width: 916 }],
      [56, {}],
      [65, { y: 960, height: 450, width: 864, radius: 48 }],
      [85, {}],
      [95, { width: 712, height: 142, radius: 75 }],
    ]
    tile(26, end, 'Call tray', 540, 960, 460, 112, 58, '#292a34', panel, {
      shadow: true,
    })
    const tray = (i) => [
      [28, { opacity: 0, scale: 0.6 }],
      [34, { opacity: 1, scale: 1 }],
      [47, { y: 1105 }],
      [56, {}],
      [65, { x: 210 + i * 132, y: 955, scale: 0.78 }],
      [85, {}],
      [94, { opacity: 0, y: 960, scale: 0.45, blur: 8 }],
    ]
    ;[
      'Mic',
      'VideoOff',
      'MonitorUp',
      'LayoutGrid',
      'AudioLines',
      'PhoneOff',
    ].forEach((glyph, i) => {
      const x = 180 + i * 144
      tile(
        28,
        end,
        glyph + ' button',
        x,
        960,
        122,
        97,
        28,
        i === 5 ? '#ec424c' : '#18191f',
        tray(i),
      )
      symbol(28, end, glyph, x, 960, 49, white, tray(i))
    })
    for (let i = 0; i < 2; i++) {
      const f = 34 + 3 * i,
        x = i ? 715 : 365
      const drop = [
        [f, { y: 428, opacity: 0, blur: 20, scale: 0.72 }],
        [f + 8, { y: 862, opacity: 1, blur: 0, scale: 1.05 }],
        [f + 12, { y: 815, scale: 1 }],
        [55, {}],
        [60, { y: 852, blur: 9 }],
        [65, { x: 198 + i * 64, y: 1090, scale: 0.255, blur: 0 }],
        [86, {}],
        [93, { opacity: 0, y: 980, scale: 0.12 }],
      ]
      tile(
        f,
        end,
        'Speaker ' + (i + 1),
        x,
        815,
        280,
        280,
        150,
        i ? '#6d6aff' : '#f6535c',
        drop,
      )
      symbol(f, end, i ? 'Radio' : 'Smile', x, 815, 147, white, drop)
    }
    const info = (x, y) => [
      ...rise(60, x, y),
      [85, {}],
      [92, { opacity: 0, blur: 10, y: 960, scale: 0.6 }],
    ]
    symbol(60, end, 'Signal', 205, 822, 61, green, info(205, 822))
    text(60, end, 'Voice connected', 460, 803, 39, green, info(460, 803), {
      align: 'left',
      width: 390,
    })
    text(60, end, 'Studio room', 460, 849, 30, '#babbc8', info(460, 849), {
      align: 'left',
      width: 390,
    })
    symbol(60, end, 'AudioLines', 846, 825, 66, green, info(846, 825))
    text(
      60,
      end,
      options.room || 'Design team',
      475,
      1090,
      36,
      white,
      info(475, 1090),
    )
    symbol(60, end, 'Headphones', 765, 1090, 46, white, info(765, 1090))
    symbol(60, end, 'Settings', 858, 1090, 46, white, info(858, 1090))
    symbol(67, 78, 'Arrow', 784, 1300, 62, ink, [
      [67, { opacity: 0 }],
      [76, { opacity: 1, x: 540, y: 1185 }],
    ])
    symbol(78, end, 'Vertical', 540, 1185, 74, ink, [
      [84, {}],
      [95, { y: 1031, scale: 0.75, opacity: 0 }],
    ])
    cue('click', 24)
    cue('pop', 41)
    cue('pop', 44, 0.17)
    cue('sweep', 55)
    cue('notify', 63, 0.13)
    cue('sweep', 82)
  }
  if (name === 'Gallery') {
    background(light)
    // Use one width curve for the pill, the four icon centers and the cursor targets.
    const stops = [
      [0, 712, 960],
      [25, 712, 960],
      [34, 820, 960],
      [42, 820, 960],
      [49, 756, 960],
      [58, 756, 960],
      [68, 920, 960],
      [87, 920, 960],
      [102, 708, 1270],
      [124, 708, 1270],
      [137, 680, 1370],
    ]
    const dockIndex = layers.length
    const dockMotion = stops.map(([frame, width, y]) => [
      frame,
      {
        width,
        y,
        opacity: frame === 137 ? 0 : 1,
        blur: frame === 137 ? 12 : 0,
      },
    ])
    tile(0, 138, 'App dock', 540, 960, 712, 142, 75, '#292a34', dockMotion, {
      shadow: true,
    })
    const slot = (i, w) => 540 + ((i - 1.5) * w) / 4
    const icons = ['Compass', 'Music', 'House', 'Aperture']
    const visits = [17, 34, 50, 68]
    icons.forEach((glyph, i) => {
      const keys = stops.map(([f, w, y]) => [
        f,
        { x: slot(i, w), y, opacity: f === 137 ? 0 : 1 },
      ])
      const arrival = visits[i],
        leave = visits[i + 1] || 88
      keys.push(
        [arrival - 6, { hot: 0, scale: 1 }],
        [arrival, { hot: 1, scale: 1.24 }],
        [arrival + 4, { scale: 1.08 }],
        [leave - 5, { scale: 1.08 }],
        [leave, { hot: 0, scale: 1 }],
      )
      if (i === 3) keys.push([78, { scale: 1.14 }], [81, { scale: 0.86 }])
      // Insert intermediate stops without changing the dock's interpolation.
      const frames = [...new Set(keys.map((k) => k[0]))].sort((a, b) => a - b)
      const poses = frames.map((f) => {
        const changes = Object.assign(
          {},
          ...keys.filter((k) => k[0] === f).map((k) => k[1]),
        )
        const [a, w, y] = stops.findLast((k) => k[0] <= f)
        const [b, v, z] = stops.find((k) => k[0] > f) || [a + 1, w, y]
        const u = (f - a) / (b - a),
          t = u * u * (3 - 2 * u)
        return [
          f,
          { ...changes, x: slot(i, w + (v - w) * t), y: y + (z - y) * t },
        ]
      })
      symbol(
        0,
        138,
        glyph,
        slot(i, 712),
        960,
        78,
        '#858591',
        [
          [0, { opacity: 0, scale: 0.6 }],
          [6, { opacity: 1, scale: 1 }],
          ...poses.filter(([f]) => f > 0),
        ],
        { accent: ['#46aeff', '#ff4864', '#ffc455', '#ff5aae'][i] },
      )
      cue('click', arrival, 0.105)
    })
    const photo = options.photo || 'assets/visuals/westminster-dusk.jpg'
    const card = [
      [86, { width: 124, height: 100, y: 989, blur: 12, opacity: 0 }],
      [92, { width: 280, height: 278, y: 910, opacity: 1, blur: 7 }],
      [102, { width: 622, height: 622, y: 825, blur: 0 }],
      [108, { width: 580, height: 580, y: 846 }],
      [122, {}],
      [136, { width: 960, radius: 68 }],
      [141, { width: 920 }],
      [150, {}],
      [156, { scale: 0.97, angle: -2 }],
      [163, { y: 420, opacity: 0, scale: 0.3, blur: 20, angle: 8 }],
    ]
    tile(86, 164, 'Gallery photo', 540, 960, 124, 100, 83, dark, card, {
      art: photo,
      shade: 0.91,
      shadow: true,
      panX: 60,
    })
    // The thumbnail opens from behind the dock.
    layers.splice(dockIndex, 0, layers.pop())
    for (const [i, line] of [
      options.title || 'London',
      options.subtitle || 'JUN 2024   /   TRIP',
    ].entries()) {
      const y = i ? 1051 : 978
      text(
        99 + i * 3,
        164,
        line,
        552,
        y,
        i ? 26 : 57,
        white,
        [
          ...rise(99 + i * 3, 552, y),
          [122, {}],
          [136, { x: 362 }],
          [141, { x: 382 }],
          [150, {}],
          [155, { opacity: 0, blur: 7 }],
        ],
        {
          align: 'left',
          width: 492,
          weight: i ? 500 : 650,
          tracking: i ? 2 : -1,
        },
      )
    }
    symbol(6, 119, 'Arrow', 63, 1188, 78, ink, [
      [6, { opacity: 0, blur: 12 }],
      [17, { x: slot(0, 712), y: 1012, opacity: 1, blur: 0 }],
      [25, {}],
      [34, { x: slot(1, 820) }],
      [42, {}],
      [50, { x: slot(2, 756) }],
      [58, {}],
      [68, { x: slot(3, 920) }],
      [75, {}],
      [80, { y: 974, scale: 0.78 }],
      [84, { scale: 1 }],
      [90, { x: 775, y: 885, blur: 7 }],
      [103, { x: 355, y: 880, blur: 0 }],
      [114, { x: 250, y: 846 }],
    ])
    symbol(119, 145, 'Horizontal', 250, 846, 92, ink, [
      [122, {}],
      [136, { x: 60 }],
      [141, { x: 80 }],
    ])
    symbol(145, end, 'Arrow', 80, 846, 78, ink, [
      [151, { x: 100, y: 1360, blur: 5 }],
      [157, { x: 535, y: 1140, blur: 12 }],
      [162, { x: 686, y: 976, blur: 0 }],
      [167, { x: 730, y: 1015 }],
    ])
    cue('click', 80)
    cue('sweep', 86)
    cue('pop', 98, 0.13)
    cue('lock', 121, 0.16)
    cue('sweep', 150)
  }
  return layers
}

export function interfaceReel(options = {}) {
  let frame = 0
  const layers = Object.entries(interfaceScenes).flatMap(([name, count]) => {
    const scene = interfaceScene(name, frame / 30, {
      ...options,
      duration: count / 30,
    })
    frame += count
    return scene
  })
  return {
    ...blank,
    name: 'Interface motion',
    seconds: frame / 30,
    dots: false,
    bg: light,
    layers,
  }
}
