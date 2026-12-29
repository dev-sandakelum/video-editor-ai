import { layer, sound, blue } from '../system/model.js'
export const scenes = [
  { title: 'Icon orbit', hint: 'Badges & zoom', seconds: 3.6 },
  { title: 'Private details', hint: 'Map & area blur', seconds: 4.8 },
  { title: 'Document flow', hint: 'Tiles to particles', seconds: 4.4 },
  { title: 'Traffic surge', hint: 'Alerts & counter', seconds: 3.8 },
  { title: 'Routing', hint: 'Focus & paths', seconds: 4.4 },
  { title: 'Storefront', hint: 'Photos & prices', seconds: 3.5 },
]
export function scene(
  index,
  at = 0,
  withSound = true,
  withVoice = true,
  recordings = [],
) {
  withVoice = Boolean(withVoice && recordings[index]?.length)
  const layers = [],
    end = scenes[index].seconds
  const add = (type, s, options = {}, until = end) => {
    const l = layer(type, at + s, {
      duration: until - s,
      exit: 'Defocus',
      ...options,
    })
    layers.push(l)
    return l
  }
  const fx = (name, t, gain = 0.29) => {
    if (withSound)
      layers.push(sound(name, at + t, gain * (withVoice ? 0.62 : 1)))
  }
  const label = (text, s = 0) =>
    add('Text', s, {
      text,
      color: blue,
      y: 348,
      effect: 'Rise',
      screen: true,
      size: 78,
    })
  const sub = (text, s, until) =>
    !withVoice && add('Caption', s, { text, effect: 'Fade', size: 64 }, until)
  const tile = (text, s, y = 900) =>
    add('Bubble', s, { text, y, width: 510, align: 'center', size: 46 })
  const pose = (t, scale, x = 540, y = 900, blur = 0) => ({
    t,
    x,
    y,
    scale,
    angle: 0,
    opacity: 1,
    blur,
  })
  if (index === 0) {
    label('One workspace')
    add('Orbit', 0, {
      text: 'Orders\nSecurity\nCloud\nCode\nSupport\nTasks',
      width: 942,
      icon: 'Layers',
      speed: 1.3,
    })
    add('Camera', 0, {
      keys: [
        pose(0.6, 1, 540, 960),
        pose(3, 1.05, 540, 940),
        pose(3.58, 1.82, 540, 900, 18),
      ],
    })
    sub('Connect your tools', 0.24, 3.4)
    fx('pop', 0.12)
    fx('click', 0.47)
    fx('sweep', 3.02)
  }
  if (index === 1) {
    label('Access control')
    add('Chat', 0, {
      width: 706,
      text: 'Nova support\n> Track order #042\nHere are your delivery details.',
      y: 860,
      speed: 2.1,
    })
    add('Focus', 1.4, { width: 746, height: 937, y: 860, blur: 11 })
    add('Delivery', 1.56, { width: 835, y: 880 })
    add('Focus', 2.57, { width: 803, height: 440, y: 880, blur: 26 })
    add('Icon', 2.68, { width: 128, y: 788, icon: 'Lock' })
    tile('Private details', 2.78, 977)
    sub('Only show', 0, 1.62)
    sub('the right person', 1.62, 3.07)
    sub('their order.', 3.07, 4.68)
    fx('type', 0, 0.22)
    fx('pop', 0.85)
    fx('notify', 1.56, 0.18)
    fx('lock', 2.65, 0.4)
  }
  if (index === 2) {
    label('Search your docs')
    add('Documents', 0, { text: 'Policy notes', speed: 1.05, y: 865 })
    ;['Read', 'Split', 'Embed'].forEach((text, i) =>
      add('Bubble', [0, 1.14, 2.56][i], {
        text,
        width: 230,
        x: 280 + 260 * i,
        y: 1306,
        size: 37,
        pad: 20,
        align: 'center',
        fill: blue,
        color: '#ffffff',
      }),
    )
    sub('Turn documents', 0.1, 1.32)
    sub('into searchable', 1.32, 2.73)
    sub('vectors.', 2.73, 4.25)
    fx('sweep', 0)
    fx('pop', 1.17)
    fx('sweep', 2.5)
    fx('click', 3.08)
  }
  if (index === 3) {
    label('Peak traffic')
    add('Glow', 1.7, { opacity: 0.32 })
    add('Icon', 0, { icon: 'Server', width: 296 })
    add('Storm', 0.35, { width: 1130, speed: 1.1, count: 42, y: 925 })
    add('Counter', 0.93, {
      text: 'Requests',
      y: 538,
      to: 12500,
      color: '#d43424',
      speed: 1.3,
    })
    sub('A sudden surge', 0.14, 1.94)
    sub('of requests.', 1.94, 3.6)
    fx('rush', 0.38, 0.26)
    fx('rush', 1.96, 0.19)
    fx('stamp', 2.71, 0.4)
  }
  if (index === 4) {
    label('Route the work')
    add('Chat', 0, {
      width: 600,
      text: 'Nova support\n> Where is my order?\nChecking now…',
      speed: 2,
    })
    add('Focus', 0.32, { width: 1030, height: 965, blur: 14 })
    add('Router', 0.38, {
      width: 966,
      speed: 1.08,
      text: 'Cache\nLookup\nWorker',
    })
    sub('Choose a path', 0.1, 2.43)
    sub('for each request.', 2.43, 4.25)
    fx('sweep', 0)
    fx('pop', 0.51)
    fx('click', 1.64)
    fx('notify', 2.94, 0.19)
  }
  if (index === 5) {
    label('Flash sale')
    add('Catalog', 0, { y: 855, discount: 30 })
    add('Bubble', 1.32, {
      text: '30% off',
      x: 540,
      y: 1280,
      width: 270,
      angle: -4,
      align: 'center',
      fill: blue,
      color: '#fff',
      size: 46,
      pad: 18,
      effect: 'Pop',
    })
    sub('Update every price', 0.15, 1.7)
    sub('in one go.', 1.7, 3.4)
    fx('sweep', 0)
    fx('stamp', 1.33)
    fx('notify', 2.53, 0.18)
  }
  if (withVoice)
    for (const clip of recordings[index]) {
      layers.push(
        layer(clip.type, at + clip.start, { ...clip, start: at + clip.start }),
      )
    }
  return layers
}
export function showcase(recordings = []) {
  let seconds = 0
  const layers = scenes.flatMap((s, i) => {
    const ls = scene(i, seconds, true, true, recordings)
    seconds += s.seconds
    return ls
  })
  return {
    schemaVersion: 1,
    name: 'Motion studies',
    bg: '#f7f8fc',
    seconds: Math.round(seconds * 30) / 30,
    dots: true,
    layers,
  }
}
