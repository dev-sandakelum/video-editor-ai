import { blank, layer, round, sound } from '../system/model.js'

export const agentScenes = { 'Agent QA': 6, 'Travel app': 15 }
const ink = '#15152a',
  white = '#ffffff',
  lime = '#abf568',
  violet = '#624dcc'
const glass = 'linear-gradient(140deg,#fffffffa,#f3f5ffbd)'
const dusk = 'assets/visuals/tokyo-lanterns.png',
  dawn = 'assets/visuals/fuji-dawn.png'

export function agentScene(name, at = 0, options = {}) {
  if (!Object.hasOwn(agentScenes, name) || !Number.isFinite(at) || at < 0)
    throw Error('Invalid agent scene')
  const end = agentScenes[name],
    start = round(at),
    clips = []
  const {
    withSound = true,
    backdrop = true,
    night = dusk,
    mountain = dawn,
    agent = 'AI Agent',
    city = 'Tokyo',
  } = options
  function add(type, a, b, props, steps = []) {
    const keys = steps.map(([t, values]) => ({
      t: round(round(t) - round(a)),
      ...values,
    }))
    clips.push(
      layer(type, round(start + round(a)), {
        effect: 'None',
        ...props,
        duration: round(round(b) - round(a)),
        keys,
      }),
    )
  }
  function cue(key, time, volume = 0.18) {
    if (withSound) clips.push(sound(key, round(start + time), volume))
  }
  function tile(
    text,
    a,
    b,
    x,
    y,
    width,
    height,
    radius,
    fill,
    opts = {},
    steps = [],
  ) {
    add(
      'Tile',
      a,
      b,
      { text, x, y, width, height, radius, fill, ...opts },
      steps,
    )
  }
  function label(text, a, b, x, y, size, opts = {}, steps = []) {
    add(
      'Text',
      a,
      b,
      {
        text,
        x,
        y,
        size,
        width: 690,
        font: 'Inter',
        tracking: -size * 0.035,
        weight: 620,
        color: ink,
        effect: 'Rise',
        ...opts,
      },
      steps,
    )
  }
  function glyph(icon, a, b, x, y, width, color, fill, opts = {}, steps = []) {
    add(
      'Icon',
      a,
      b,
      {
        text: icon,
        icon,
        x,
        y,
        width,
        color,
        fill,
        shadow: false,
        effect: 'Pop',
        ...opts,
      },
      steps,
    )
  }
  if (name === 'Agent QA') {
    if (backdrop)
      tile(
        'Backdrop',
        0,
        end,
        540,
        960,
        1080,
        1920,
        0,
        'radial-gradient(ellipse at 50% 52%,#afbaf7,#e6e9fa 65%,#fafaff)',
      )
    label('Internal QA', 0, end, 540, 282, 91, { weight: 740 })
    label('Testing', 0.17, 4.52, 540, 380, 44, { color: violet, exit: 'Fade' })
    const checks = options.checks ?? [
      'Speed',
      'Context',
      'Accuracy',
      'Follow-up',
    ]
    if (
      !Array.isArray(checks) ||
      checks.length !== 4 ||
      checks.some((s) => typeof s !== 'string')
    )
      throw Error('Expected four QA labels')
    tile('Panel shadow', 0, end, 540, 1015, 640, 765, 72, '#2638794a', {
      blur: 50,
      effect: 'Fade',
    })
    tile(
      'Chat panel',
      0,
      end,
      540,
      953,
      696,
      775,
      55,
      'linear-gradient(#ffffff,#f7f8ff 50%,#dce3fb)',
      { shadow: true, effect: 'Rise' },
    )
    glyph('User', 0.24, end, 292, 663, 96, white, violet)
    label(agent, 0.25, end, 530, 662, 44, { width: 334, align: 'left' })
    tile('Divider', 0.4, end, 540, 740, 580, 3, 2, '#e2e5f3', {
      effect: 'Slide',
    })
    const rows = [
      [303, 827, 1],
      [776, 1008, -1],
      [303, 1189, 1],
    ]
    rows.forEach(([x, y, dir], i) => {
      const t = 0.5 + i * 0.46
      tile(
        'Speaker ' + (i + 1),
        t,
        end,
        x,
        y,
        61,
        61,
        31,
        dir === 1 ? '#9371d6' : '#7693f3',
        { effect: 'Pop' },
      )
      ;[331, 410, 186].forEach((width, j) => {
        const edge = x + dir * 66,
          a = t + 0.08 + j * 0.065
        tile(
          'Message ' + (i + 1),
          a,
          end,
          edge + (dir * width) / 2,
          y - 13 + j * 39,
          width,
          20,
          12,
          dir === 1 ? '#e2d8f4' : '#c7d3ff',
          {},
          [
            [a, { width: 1, x: edge }],
            [a + 0.39, {}],
          ],
        )
      })
    })
    const reviewers = [
      [1.04, 2.04, 286, 840, 44, 1120, ink],
      [1.73, 2.8, 743, 1010, 982, 1285, '#4231a0'],
      [2.35, 3.55, 375, 1219, 128, 1420, '#235b99'],
    ]
    reviewers.forEach(([a, hit, x, y, sx, sy, color], i) => {
      add(
        'Pointer',
        a,
        end,
        {
          text: 'QA',
          color,
          x,
          y,
          clickAt: round(hit) - round(a),
          effect: 'Fade',
          scale: 0.91,
        },
        [
          [a, { x: sx, y: sy, blur: 7 }],
          [hit - 0.17, { x: x + 14, y: y - 18 }],
          [hit, {}],
          [hit + 0.42, { x: x + 26, y: y + 37 }],
          [4.17, { x: x + 15, y: y + 24 }],
          [4.45, { x: x + 15, y: y + 24, scale: 0.76 }],
          [4.72, { x: x + 24, y: y + 33 }],
          [end, { y: y + 16 }],
        ],
      )
      cue('click', hit)
    })
    checks.forEach((text, i) => {
      const x = i % 2 ? 778 : 302,
        y = i < 2 ? 485 : 1438,
        t = [2.04, 2.8, 3.55, 4.45][i]
      tile('Check ' + (i + 1), t, end, x, y, 425, 105, 34, glass, {
        shadow: true,
        effect: 'Pop',
      })
      glyph('Check', t + 0.06, end, x - 156, y, 59, ink, lime)
      label(text, t + 0.08, end, x - 18, y, 29, { width: 202, effect: 'Fade' })
      label('Passed', t + 0.14, end, x + 130, y, 27, {
        width: 125,
        weight: 760,
        effect: 'Fade',
      })
      cue('pop', t + 0.09, 0.12)
    })
    label('4 of 4 passed', 4.53, end, 540, 380, 43, {
      color: '#24563a',
      effect: 'Pop',
    })
    label('Ready to launch', 4.61, end, 540, 1633, 53, {
      fill: ink,
      color: white,
      width: 550,
      radius: 80,
      pad: 34,
      shadow: true,
    })
    cue('notify', 4.57, 0.16)
    return clips
  }

  if (options.camera ?? backdrop) {
    add('Camera', 0, end, { text: 'Phone dolly' }, [
      [2.6, { scale: 1.13, y: 922 }],
      [3.9, { scale: 1.02, y: 960 }],
      [5.65, { scale: 1.16, y: 995 }],
      [6.9, { scale: 1.07, y: 946 }],
      [9.8, { scale: 1, y: 960 }],
      [10.86, { scale: 1.18, y: 929 }],
      [12.48, { scale: 1.09, y: 936 }],
      [13.97, { scale: 1.04, y: 952 }],
      [15, {}],
    ])
  }
  // The chassis stays fixed. Its light, glass and content move on separate tracks.
  if (backdrop) {
    tile(
      'Backdrop',
      0,
      end,
      540,
      960,
      1080,
      1920,
      0,
      'linear-gradient(135deg,#c0b6c3,#fff0dc 30%,#f3f5ff 49%,#a5b5e8 73%,#6d77a5)',
    )
    tile(
      'Window light',
      0,
      end,
      540,
      930,
      2570,
      490,
      0,
      '#ffffffb0',
      { angle: -40, blur: 98 },
      [
        [0, { x: -470 }],
        [6, { x: 799 }],
        [12, { x: 1340 }],
        [15, { x: 1760 }],
      ],
    )
    tile(
      'Floor',
      0,
      end,
      540,
      1705,
      2200,
      570,
      0,
      'linear-gradient(#d3d5e2,#7380a9)',
      { angle: -5, blur: 14 },
      [
        [6, { angle: 5 }],
        [15, { angle: -5 }],
      ],
    )
    tile(
      'Cast shadow',
      0,
      end,
      437,
      1640,
      830,
      78,
      170,
      '#29234191',
      { blur: 40 },
      [
        [7, { x: 575 }],
        [15, { x: 437 }],
      ],
    )
  }
  tile(
    'Phone rim',
    0,
    end,
    540,
    935,
    694,
    1414,
    108,
    'linear-gradient(117deg,#77798d,#fff 32%,#636582 54%,#e8f6ff 80%,#656883)',
    { shadow: true },
  )
  tile(
    'Glass screen',
    0,
    end,
    540,
    935,
    680,
    1400,
    102,
    'radial-gradient(ellipse at 72% 57%,#ffdcbc,transparent 31%),linear-gradient(160deg,#f4fbff,#cadbff 45%,#b7b5ed 76%,#f3f6ff)',
  )
  function home(a, b, returning) {
    const exit = returning ? 'None' : 'Fade'
    label(returning ? 'All set,' : 'Good morning,', a, b, 540, 591, 64, {
      width: 559,
      align: 'left',
      exit,
    })
    label('Mia.', a + 0.11, b, 540, 674, 70, {
      width: 559,
      align: 'left',
      exit,
      weight: 740,
    })
    label(
      returning ? 'Evening walk saved' : 'Your next trip',
      returning ? 14.5 : a + 0.19,
      b,
      540,
      1410,
      38,
      { width: 480, fill: glass, radius: 60, pad: 24, exit },
    )
  }
  home(0, 1.97, false)
  const passSteps = [
    [1.58, {}],
    [2.28, { y: 1182 }],
    [3.18, { y: 1182 }],
    [3.8, { y: 495, scale: 0.72 }],
  ]
  tile(
    'Boarding pass',
    0.12,
    5.9,
    540,
    1040,
    586,
    268,
    48,
    glass,
    { shadow: true, effect: 'Rise', exit: 'Lift' },
    passSteps,
  )
  label(
    'JFK    →    HND',
    0.12,
    5.9,
    540,
    994,
    56,
    { width: 550, weight: 760, exit: 'Lift' },
    [
      [1.58, {}],
      [2.28, { y: 1136 }],
      [3.18, { y: 1136 }],
      [3.8, { y: 462, scale: 0.72 }],
    ],
  )
  label(
    'New York      /      ' + city,
    0.12,
    5.9,
    540,
    1091,
    37,
    { width: 550, exit: 'Lift' },
    [
      [1.58, {}],
      [2.28, { y: 1233 }],
      [3.18, { y: 1233 }],
      [3.8, { y: 532, scale: 0.72 }],
    ],
  )
  tile(
    'Destination',
    1.68,
    3.68,
    540,
    758,
    586,
    506,
    46,
    ink,
    { art: mountain, shadow: true, exit: 'Defocus' },
    [
      [1.68, { height: 10, y: 892, opacity: 0 }],
      [2.29, {}],
      [3.17, {}],
      [3.65, { height: 60, y: 405 }],
    ],
  )
  cue('sweep', 1.62)
  label('Welcome to ' + city + '.', 3.72, 5.95, 540, 820, 52, {
    width: 598,
    exit: 'Fade',
  })
  label('What would you like to see?', 3.85, 5.95, 540, 903, 35, {
    weight: 470,
    width: 560,
    exit: 'Fade',
  })
  label('Plan my evening', 3.92, 5.72, 540, 1115, 38, {
    width: 574,
    fill: glass,
    radius: 65,
    pad: 28,
    align: 'left',
    effect: 'Type',
    exit: 'Fade',
  })
  glyph('Check', 4.12, 5.96, 775, 1116, 74, white, ink, { exit: 'Fade' }, [
    [5.64, {}],
    [5.72, { scale: 0.77 }],
    [5.89, {}],
  ])
  ;['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].forEach((row, r) => {
    ;[...row].forEach((key, i) => {
      const t = 4.23 + Math.max(0, 'PLANMYEVENING'.indexOf(key)) * 0.1
      label(
        key,
        3.83 + r * 0.05,
        6,
        540 + (i - (row.length - 1) / 2) * 60,
        1255 + r * 78,
        30,
        {
          width: 52,
          fill: white,
          pad: 5,
          radius: 10,
          exit: 'Fade',
          weight: 530,
        },
        'PLANMYEVENING'.includes(key)
          ? [
              [t - 0.07, {}],
              [t, { scale: 1.29, y: 1237 + r * 78 }],
              [t + 0.08, {}],
            ]
          : [],
      )
    })
  })
  tile('Space', 4, 6, 540, 1493, 345, 58, 15, white, {
    effect: 'Rise',
    exit: 'Fade',
  })
  cue('type', 4.16, 0.12)
  cue('click', 5.72)
  tile(
    'Thinking',
    5.86,
    6.95,
    540,
    903,
    136,
    136,
    68,
    'radial-gradient(circle at 31% 20%,white,#777bff,#ff9fd9)',
    { effect: 'Pop', exit: 'Defocus' },
    [
      [6.26, { angle: 115, scale: 1.3 }],
      [6.94, { angle: 296, scale: 0.46 }],
    ],
  )
  label('Your evening', 6.52, 10.22, 540, 495, 57, { exit: 'Fade' })
  tile(
    'Mountain guide',
    6.55,
    10.32,
    540,
    955,
    500,
    683,
    52,
    ink,
    { art: mountain, shade: 0.96, shadow: true, effect: 'Pop', exit: 'Fade' },
    [
      [7.98, {}],
      [8.6, { width: 492, height: 412, y: 833 }],
    ],
  )
  label(
    'Near ' + city,
    6.86,
    10.22,
    540,
    1171,
    55,
    { color: white, exit: 'Fade' },
    [
      [7.98, {}],
      [8.6, { y: 939, scale: 0.83 }],
    ],
  )
  cue('pop', 6.67)
  tile('Sunrise', 8.41, 10.32, 395, 1247, 264, 323, 35, ink, {
    art: mountain,
    shade: 0.92,
    effect: 'Rise',
    exit: 'Defocus',
  })
  label('Sunrise', 8.57, 10.26, 395, 1341, 33, {
    width: 246,
    color: white,
    exit: 'Fade',
  })
  tile(
    'Night walk',
    8.6,
    12.95,
    685,
    1247,
    264,
    323,
    35,
    ink,
    { art: night, shade: 0.97, effect: 'Rise', exit: 'Fade' },
    [
      [9.82, {}],
      [10, { scale: 0.91 }],
      [10.68, { x: 540, y: 935, width: 680, height: 1400, radius: 102 }],
    ],
  )
  label('After dark', 8.76, 10.09, 685, 1341, 33, {
    width: 254,
    color: white,
    exit: 'Fade',
  })
  cue('click', 10)
  cue('sweep', 10.09)
  label(city + ' at night', 10.55, 12.86, 540, 1245, 63, {
    color: white,
    width: 618,
    exit: 'Fade',
  })
  label(
    'Show route',
    10.76,
    12.86,
    540,
    1431,
    39,
    { width: 410, fill: white, pad: 26, radius: 67, exit: 'Fade' },
    [
      [12.2, {}],
      [12.31, { scale: 0.9 }],
      [12.45, {}],
    ],
  )
  cue('click', 12.31)
  tile(
    'Night map',
    12.43,
    14.56,
    540,
    935,
    680,
    1400,
    102,
    'radial-gradient(ellipse at 75% 40%,#1a3244,#081322)',
    { effect: 'Fade', exit: 'Fade' },
  )
  const points = [
    [348, 1150],
    [570, 1020],
    [473, 817],
    [713, 644],
  ]
  for (let i = 0; i < 11; i++) {
    const x = 420 + ((i * 121) % 241),
      y = 600 + ((i * 171) % 700)
    tile('Street', 12.56, 14.49, x, y, 492, 4, 1, '#ffffff22', {
      angle: i % 2 ? -31 : 64,
      effect: 'Fade',
      exit: 'Fade',
    })
  }
  points.forEach(([x, y], i) => {
    const a = 12.72 + i * 0.27
    if (i) {
      const [px, py] = points[i - 1],
        angle = (Math.atan2(y - py, x - px) * 180) / Math.PI
      tile(
        'Route',
        a - 0.27,
        14.48,
        (px + x) / 2,
        (py + y) / 2,
        Math.hypot(x - px, y - py),
        10,
        5,
        '#8af1ff',
        { angle, exit: 'Fade' },
        [
          [a - 0.27, { width: 1, x: px, y: py }],
          [a, {}],
        ],
      )
    }
    tile('Stop', a, 14.48, x, y, 31, 31, 16, white, {
      effect: 'Pop',
      exit: 'Fade',
    })
  })
  label('Evening walk', 12.78, 14.49, 540, 1410, 47, {
    color: white,
    exit: 'Fade',
  })
  cue('notify', 13.54)
  home(14.29, end, true)
  glyph('Check', 14.28, end, 540, 1020, 166, ink, lime)
  tile('Camera pill', 0, end, 540, 304, 163, 49, 25, '#080812')
  label('9:41', 0, end, 330, 309, 30, {
    width: 124,
    weight: 750,
    effect: 'None',
    fill: glass,
    radius: 24,
  })
  tile('Home bar', 0, end, 540, 1587, 218, 11, 8, '#737789')
  return clips
}

export function agentReel(options = {}) {
  return {
    ...blank,
    name: 'Agent motion',
    dots: false,
    seconds: 21,
    layers: [
      ...agentScene('Agent QA', 0, options),
      ...agentScene('Travel app', 6, options),
    ],
  }
}
