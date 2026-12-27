import { blank, layer, sound } from '../studio/api.mjs'
import voice from './react-lines.json' with { type: 'json' }
const layers = [],
  blue = '#2857df',
  ink = '#112143',
  cyan = '#70e5ff'
const titles = [
  'One tap. One link.',
  'React + Next.js',
  'Components',
  'From JSX to UI',
  'One trip card',
  'Props',
  'Local state',
  'A click, in code',
  'Two sources of truth?',
  'Lift state up',
  'After a refresh',
  'The App Router',
  'A dynamic route',
  'One route, many trips',
  'Server Components',
  'Client Components',
  'Across the boundary',
  'Waiting for reviews',
  'Streaming',
  'Build your first trip',
]
for (let i = 0; i < 20; i++) {
  const at = i * 9,
    dark = [1, 3, 7, 11, 12, 14, 16, 19].includes(i),
    fg = dark ? '#ffffff' : ink,
    accent = dark ? cyan : blue
  function add(type, t, o = {}, end = 9) {
    layers.push(
      layer(type, at + t, {
        duration: end - t,
        effect: 'Rise',
        exit: 'Fade',
        ...o,
      }),
    )
  }
  const fx = (name, t, g = 0.14) => layers.push(sound(name, at + t, g))
  const txt = (text, y, t = 0, o = {}, end = 9) =>
    add('Text', t, { text, y, size: 56, color: fg, weight: 750, ...o }, end)
  const tag = (text, y, t, o = {}, end) =>
    txt(
      text,
      y,
      t,
      {
        size: 42,
        width: 790,
        pad: 23,
        radius: 32,
        color: 'white',
        fill: blue,
        effect: 'Pop',
        ...o,
      },
      end,
    )
  const pic = (src, x, y, width, t, o = {}, end) =>
    add(
      'Image',
      t,
      {
        src: 'rn-' + src + '.svg',
        text: src + '',
        width,
        x,
        y,
        effect: 'Pop',
        ...o,
      },
      end,
    )
  const trip = (n, x, y, width, t, o = {}, end) =>
    pic(n, x, y, width, t, { radius: width * 0.046, shadow: true, ...o }, end)
  const icon = (icon, x, y, t, o = {}, end) =>
    add(
      'Icon',
      t,
      { icon, x, y, width: 170, fill: blue, shadow: true, effect: 'Pop', ...o },
      end,
    )
  const click = (t, x, y) => {
    add(
      'Pointer',
      t,
      {
        x: x + 210,
        y: y + 180,
        text: '',
        color: '#101e42',
        effect: 'Fade',
        clickAt: 0.72,
        keys: [
          { t: 0.67, x, y },
          { t: 1.35, x, y },
        ],
      },
      t + 1.55,
    )
    fx('click', t + 0.72, 0.31)
  }
  const heart = (t, x, y, end = 9) => {
    pic('heart0', x, y, 118, 0.65, { exit: 'None' }, t)
    pic(
      'heart1',
      x,
      y,
      118,
      t,
      {
        keys: [
          { t: 0.3, scale: 1.3 },
          { t: 0.67, scale: 1 },
        ],
      },
      end,
    )
    click(t - 0.72, x, y)
  }
  const code = (lines, t = 0.7, y = 635) => {
    add('Box', t, {
      width: 920,
      height: 118 + lines.length * 80,
      y: y + (lines.length - 1) * 40,
      fill: '#1c315c',
      shadow: true,
      radius: 38,
    })
    lines.forEach((v, j) =>
      txt(v, y + j * 80, t + 0.22 + j * 0.75, {
        size: Math.min(46, Math.floor(1340 / v.length)),
        align: 'left',
        width: 815,
        color: j % 2 ? '#ffe098' : '#aff6ff',
        weight: 600,
        effect: 'Type',
      }),
    )
    fx('type', t + 0.3, 0.09)
  }
  const flow = (items, delay = 1.9) => {
    items.forEach(([symbol, label], j) => {
      let y = 608 + j * 312,
        t = 0.65 + j * delay
      if (j) txt('↓', y - 159, t - 0.55, { color: accent, size: 78 })
      tag(label, y, t, {
        x: 615,
        width: 643,
        fill: dark ? '#263968' : 'white',
        color: fg,
        shadow: true,
      })
      icon(symbol, 201, y, t + 0.16, { fill: [blue, '#7846df', '#008b89'][j] })
      fx('pop', t + 0.16)
    })
    add('Icon', 6.15, {
      icon: 'Check',
      width: 94,
      fill: '#00ab85',
      x: 907,
      y: 580,
      effect: 'Pop',
      keys: [{ t: 1.9, y: 1234, x: 907 }],
    })
  }
  add('Box', 0, {
    width: 1080,
    height: 1920,
    radius: 0,
    y: 960,
    fill: dark ? '#0d1939' : '#edf4ff',
    effect: i ? 'Slide' : 'None',
    exit: 'None',
  })
  if ([0, 2, 11, 15, 19].includes(i)) {
    const shot = {
      0: 'Desktop',
      2: 'Phone',
      11: 'Gallery',
      15: 'Phone',
      19: 'Desk',
    }[i]
    add('Product3D', 0, {
      shot,
      backdrop: dark ? '#12214d' : i === 15 ? '#ffbbd4' : '#a6daff',
      color: i === 15 ? '#d63775' : blue,
      effect: i ? 'Iris' : 'None',
      exit: 'None',
      motion: i !== 2,
      phase: i === 2 ? 0.15 : 0,
      keys:
        i === 2
          ? [
              { t: 4, yaw: 18, depth: 110 },
              { t: 8.9, yaw: -12 },
            ]
          : [],
    })
  } else {
    add('Camera', 0, {
      keys: [
        { t: 3.7, scale: 1.054, y: 935 },
        { t: 6.2, scale: 1.018, y: 980 },
        { t: 8.97, scale: 1.063, y: 948 },
      ],
    })
  }
  fx('sweep', 0.03, 0.11)
  const header = i === 19 ? ink : fg
  txt(
    (i < 11 ? 'REACT' : 'NEXT.JS') +
      '     /     ' +
      String(i + 1).padStart(2, '0') +
      '   —   20',
    154,
    0.08,
    { screen: true, color: i === 19 ? blue : accent, size: 31, weight: 800, ...(i===19?{fill:'white',pad:10,width:420}:{}) },
  )
  txt(titles[i], 280, 0.16, {
    screen: true,
    color: header,
    ...(i===19?{fill:'white',pad:14}:{}),
    size: titles[i].length > 18 ? 70 : 83,
    weight: 850,
  })
  switch (i) {
    case 0:
      heart(1.76, 850, 799, 4.3)
      tag('/trips/naples', 1254, 3.96, { width: 546 })
      fx('notify', 4.05)
      break
    case 1:
      pic('atom', 540, 723, 388, 0.44, {
        keys: [
          { t: 3.1, angle: 65 },
          { t: 4.9, x: 299, angle: 110 },
          { t: 8.8, x: 299, angle: 190 },
        ],
      })
      txt('React', 1028, 1, { keys: [{ t: 2.6 }, { t: 3.9, x: 299 }] })
      txt('N', 723, 4.25, {
        x: 783,
        width: 374,
        size: 219,
        pad: 53,
        radius: 240,
        fill: '#02050d',
        effect: 'Pop',
      })
      txt('Next.js', 1028, 4.56, { x: 783 })
      tag('UI library   +   framework', 1280, 6.16)
      fx('pop', 4.3)
      break
    case 2:
      for (const [j, x, y, str] of [
        [0, 205, 519, 'Header'],
        [1, 871, 734, 'Photo'],
        [2, 214, 1178, 'Button'],
      ]) {
        tag(str, y, 1.54 + j * 1.25, { x, width: 254, size: 38 })
        fx('pop', 1.54 + j * 1.25)
      }
      break
    case 3:
      code(['function TripCard() {', '   return <h2>Naples</h2>', '}'])
      txt('↓', 996, 3.4, { color: cyan })
      tag('Naples', 1175, 4.34, {
        color: ink,
        fill: 'white',
        size: 64,
        width: 550,
      })
      fx('lock', 4.34)
      break
    case 4:
      trip(0, 540, 851, 800, 0.52, {
        keys: [{ t: 3 }, { t: 5.3, y: 743, angle: -6, scale: 0.88 }],
      })
      tag('name = "Naples"', 1124, 4.7)
      tag('photo = coast', 1279, 6.14, { fill: '#007d79' })
      break
    case 5:
      for (let j = 0; j < 3; j++) {
        trip(j, 540, 901, 775, 0.36 + j * 2.2, {
          keys: [
            { t: 1.35 },
            { t: 2.18, x: 230 + j * 310, y: 1235, scale: 0.36 },
          ],
        })
        fx('pop', 0.36 + j * 2.2)
      }
      txt('<TripCard />', 698, 6.8, { color: blue, size: 84 })
      break
    case 6:
      trip(0, 540, 836, 816, 0.4)
      heart(1.44, 831, 704)
      tag('saved = true', 1255, 2.11, { fill: '#ce3159' })
      break
    case 7:
      code([
        'const [saved, setSaved] =',
        '   useState(false)',
        'onClick={() => setSaved(!saved)}',
      ])
      heart(3.47, 540, 1102)
      tag('false', 1306, 0.52, {}, 3.47)
      tag('true', 1306, 3.47, { fill: '#078871' })
      break
    case 8:
      tag('Saved trips     0', 528, 0.56, { fill: ink })
      trip(0, 540, 925, 739, 1.2)
      heart(4.55, 794, 798)
      tag('Count still says 0', 1305, 5.66, { fill: '#bc3357' })
      fx('stamp', 5.7)
      break
    case 9:
      tag('Parent   ·   saved trips', 550, 0.52)
      txt('↙               ↘', 729, 1.9, { color: blue, size: 82 })
      icon('Layers', 304, 934, 2.4)
      icon('Photo', 765, 934, 3.2)
      txt('Header', 1092, 2.6, { x: 304, width: 380 })
      txt('Card', 1092, 3.4, { x: 765, width: 380 })
      tag('count', 1253, 4.38, { width: 353, x: 304 })
      tag('onSave', 1253, 5.57, { width: 353, x: 765, fill: '#733fd1' })
      break
    case 10:
      tag('Saved trips   ·   1', 809, 0.46, {}, 2.55)
      tag('Saved trips   ·   0', 809, 2.55, {}, 4.51)
      icon('Clock', 540, 570, 0.51, { keys: [{ t: 2, angle: 360 }] }, 4.45)
      fx('lock', 2.55)
      icon('Database', 540, 933, 4.32, { width: 290 })
      tag('Save to database', 1221, 6.41)
      break
    case 11:
      tag('/trips/naples', 1333, 1.75, { fill: '#6d44e6' })
      click(3.29, 684, 1344)
      break
    case 12:
      code(
        ['app/', '    trips/', '        [slug]/', '            page.tsx'],
        0.62,
        668,
      )
      tag('[slug]   =   dynamic segment', 1218, 5.5, { size: 40 })
      break
    case 13:
      tag('/trips/[slug]', 513, 0.53)
      tag('/trips/naples', 714, 2.66, { fill: '#008478' })
      trip(0, 540, 1100, 712, 4.15)
      fx('pop', 4.16)
      break
    case 14:
      flow([
        ['Server', 'Server Component'],
        ['Database', 'Read the trip'],
        ['Photo', 'Render the page'],
      ])
      break
    case 15:
      tag('SaveButton.tsx', 1253, 3.8, { width: 555, fill: ink })
      tag('"use client"', 1395, 5.83, { fill: '#c52760', width: 480 })
      fx('click', 5.9)
      break
    case 16:
      flow([
        ['Lock', 'Server   ·   secrets'],
        ['Parcel', 'tripId = 42'],
        ['Globe', 'Browser   ·   button'],
      ])
      break
    case 17:
      trip(0, 540, 683, 678, 0.45)
      tag('<Suspense>', 1025, 2.45)
      for (let j = 0; j < 3; j++)
        add('Box', 3.45 + j * 0.24, {
          width: 720 - j * 66,
          height: 47,
          y: 1165 + j * 81,
          fill: '#aec6ec',
          keys: Array.from({ length: 8 }, (_, k) => ({
            t: k * 0.63,
            opacity: k % 2 ? 0.35 : 1,
          })),
        })
      break
    case 18:
      trip(0, 540, 683, 678, 0.25)
      txt('Reviews', 1018, 0.48, { size: 47 })
      for (let j = 0; j < 2; j++) {
        const a = 3.43 + j * 1.12
        add(
          'Box',
          0.52,
          { y: 1154 + j * 147, width: 727, height: 85, fill: '#b9ceec' },
          a,
        )
        tag(
          ['★★★★★   Beautiful coast', '★★★★☆   Great food'][j],
          1154 + j * 147,
          a,
          { color: ink, fill: 'white', shadow: true },
        )
        fx('pop', a)
      }
      break
    case 19:
      tag('React   +   Next.js', 1367, 0.59, { width: 602 }, 5.6)
      tag('Choose your city', 1331, 6.16, { width: 636 })
      fx('notify', 6.2)
      break
  }
  for (const [k, v] of voice[i].entries()) {
    if (v.type === 'Caption' && /Next J$|called J$/.test(v.text)) {
      const next = voice[i][k + 1]
      const jsx = v.text.endsWith('called J')
      v.text = jsx ? 'syntax called JSX.' : v.text.replace('Next J', 'Next.js')
      v.times = v.times.slice(0, v.text.split(' ').length)
      if (jsx || next.text === 'S.') {
        v.duration = next.start + next.duration - v.start
        next.skip = true
      } else {
        v.duration = next.start + next.times[1] - v.start
        next.start += next.times[1]
        next.duration -= next.times[1]
        next.times = next.times.slice(1).map((x) => x - next.times[1])
        next.text = next.text.slice(2)
      }
    }
    if (v.skip) continue
    if (v.type === 'Caption')
      v.size = Math.min(55, Math.floor(1330 / v.text.length))
    if (v.type === 'Caption')
      Object.assign(v, {
        color: dark && i !== 19 ? 'white' : ink,
        highlight: dark && i !== 19 ? cyan : blue,
        accent: dark && i !== 19 ? ink : 'white',
        fill: [0, 2, 15, 19].includes(i) ? '#fffffff2' : 'transparent',
        pad: 14,
        width: 981,
      })
    layers.push(v)
  }
  add('Box', 0, {
    y: 1834,
    width: 896,
    height: 9,
    radius: 8,
    screen: true,
    fill: '#758bbc47',
    effect: 'None',
    exit: 'None',
  })
  add('Box', 0, {
    y: 1834,
    width: 896,
    height: 9,
    screen: true,
    fill: dark && i !== 19 ? cyan : blue,
    effect: 'None',
    exit: 'None',
    scale: (i + 0.01) / 20,
    x: 92 + (448 * i) / 20,
    ease: 'Linear',
    keys: [{ t: 9, scale: (i + 1) / 20, x: 92 + (448 * (i + 1)) / 20 }],
  })
}
export default {
  ...blank,
  name: 'React + Next.js · Build a trip planner',
  seconds: 180,
  dots: false,
  bg: '#edf4ff',
  layers,
}
