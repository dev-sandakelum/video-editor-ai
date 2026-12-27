import { cue } from './cues.mjs'
export const blue = '#1935bf'
export const blank = {
  schemaVersion: 1,
  name: 'Untitled film',
  seconds: 12,
  bg: '#f6f7fb',
  dots: true,
  layers: [],
}
export function voiceClips(project) {
  return project.layers.filter(
    (l) =>
      ['Video', 'Audio'].includes(l.type) &&
      l.bus === 'Voice' &&
      l.src &&
      !l.hidden &&
      l.volume > 0 &&
      (project.mix?.Voice ?? 1) > 0 &&
      l.start < project.seconds &&
      l.duration > 0,
  )
}
export const round = (t) => Math.round(t * 30) / 30
export const clamp = (x) => Math.min(1, Math.max(0, x))
export const fields = ['x', 'y', 'scale', 'angle', 'opacity', 'blur']
export const spatialFields = [...fields, 'yaw', 'pitch', 'depth']
export const poseFields = (l) =>
  ['Product3D', 'Card3D'].includes(l.type) ? spatialFields : fields
export const productShots = ['Desktop', 'Phone', 'Gallery', 'Desk', 'Outro']
export const cardFaces = ['Pass', 'Photo', 'Message', 'Button']
const spatial = {
  yaw: 0,
  pitch: 0,
  depth: 0,
  perspective: 2100,
  phase: 0,
  cycle: 0,
}
export const presets = {
  Product3D: {
    ...spatial,
    shot: 'Desktop',
    text: 'Roam\nAmalfi Coast\nPlan a trip',
    width: 1080,
    y: 960,
    color: '#2875e6',
    backdrop: '#89ceff',
    radius: 0,
    environment: true,
    details: true,
    motion: true,
  },
  Card3D: {
    ...spatial,
    face: 'Pass',
    text: 'Naples\nBoarding pass',
    width: 390,
    color: '#ff9060',
    yaw: 14,
    pitch: -8,
    effect: 'Pop',
  },
  Pointer: {
    text: 'Mia',
    color: '#4c38ca',
    width: 198,
    clickAt: 0.6,
    duration: 1.6,
  },
  Catalog: {
    text: 'Running shoes\nSprint | $89\nIris | $75\nMint | $92\nTerra | $99\nShadow | $85\nSand | $79',
    color: blue,
    width: 906,
    effect: 'Rise',
    discount: 30,
  },
  Text: { text: 'Your title', size: 70, width: 940 },
  Caption: {
    text: 'Your words here',
    width: 990,
    y: 1450,
    size: 66,
    screen: true,
  },
  Box: { text: 'Panel', fill: '#ffffff', shadow: true, radius: 48 },
  Bubble: {
    text: 'How can I help?',
    fill: '#ffffff',
    shadow: true,
    effect: 'Pop',
    size: 39,
    align: 'left',
    pad: 32,
  },
  Icon: {
    text: 'Icon',
    icon: 'Server',
    width: 216,
    fill: blue,
    color: '#ffffff',
    radius: 500,
    shadow: true,
    effect: 'Pop',
  },
  Orbit: {
    icon: 'Code',
    text: 'Data\nAccess\nCloud\nAPI\nChat\nTasks',
    width: 990,
    color: blue,
    effect: 'Pop',
  },
  Documents: { text: 'Size guide', width: 900, color: blue, effect: 'Rise' },
  Router: {
    text: 'Cache\nFast path\nWorker',
    icon: 'Route',
    width: 950,
    color: blue,
    effect: 'Pop',
  },
  Chat: {
    text: 'Support\nHow can I help?\n> Where is my order?\nYour order is on its way.',
    icon: 'Chat',
    color: blue,
    duration: 6,
    effect: 'Rise',
  },
  Delivery: {
    text: 'Order #042\nArriving today by 4 pm\nTrack order',
    color: blue,
    effect: 'Pop',
  },
  Storm: { text: 'Where is my order?', color: blue, width: 1080, count: 34 },
  Counter: {
    text: 'Requests',
    from: 0,
    to: 9000,
    prefix: '',
    suffix: '',
    color: blue,
    size: 74,
    width: 670,
    pad: 32,
    shadow: true,
    fill: '#ffffff',
    effect: 'Pop',
  },
  Focus: {
    text: 'Area blur',
    width: 650,
    height: 340,
    blur: 21,
    radius: 35,
    effect: 'Fade',
  },
  Glow: {
    text: 'Edge light',
    color: '#ff523f',
    width: 1080,
    height: 1920,
    y: 960,
    opacity: 0.42,
    radius: 0,
    effect: 'Fade',
    screen: true,
  },
  Camera: { text: 'Camera', x: 540, y: 960, screen: true },
  Image: {
    text: 'Image',
    width: 900,
    radius: 32,
    height: 620,
    fit: 'Natural',
    panX: 50,
    panY: 50,
  },
  Video: {
    text: 'Video',
    width: 1080,
    radius: 0,
    height: 1920,
    y: 960,
    fit: 'Natural',
    panX: 50,
    panY: 50,
    bus: 'Media',
  },
  Audio: { text: 'Audio', bus: 'Voice' },
}
export function layer(type, start = 0, extra = {}) {
  const l = {
    id: crypto.randomUUID(),
    type,
    start,
    duration: 4,
    x: 540,
    y: 895,
    width: 720,
    height: 400,
    size: 60,
    text: '',
    color: '#111526',
    fill: 'transparent',
    align: 'center',
    radius: 28,
    pad: 0,
    shadow: false,
    blur: 0,
    volume: 1,
    fadeIn: 0,
    fadeOut: 0,
    angle: 0,
    scale: 1,
    opacity: 1,
    offset: 0,
    effect: 'None',
    exit: 'None',
    speed: 1,
    keys: [],
    ...presets[type],
    ...extra,
  }
  if (type === 'Camera' && !extra.keys)
    l.keys = [
      {
        t: Math.min(1, l.duration * 0.8),
        x: 540,
        y: 875,
        scale: 1.32,
        opacity: 1,
        angle: 0,
        blur: 0,
      },
    ]
  return l
}
export function pose(l, t) {
  const channels = poseFields(l)
  const a = [
    { t: 0, ...Object.fromEntries(channels.map((k) => [k, l[k] ?? 0])) },
    ...l.keys,
  ].sort((a, b) => a.t - b.t)
  const p = a.filter((k) => k.t <= t).at(-1) || a[0],
    q = a.find((k) => k.t > t) || p
  let u = q === p ? 0 : clamp((t - p.t) / (q.t - p.t))
  if (l.ease !== 'Linear') u = l.ease === 'Hold' ? 0 : u * u * (3 - 2 * u)
  return Object.fromEntries(
    channels.map((k) => {
      const first = p[k] ?? l[k] ?? 0
      return [k, first + ((q[k] ?? l[k] ?? 0) - first) * u]
    }),
  )
}
export const active = (l, frame) =>
  !l.hidden &&
  frame >= Math.round(l.start * 30) &&
  frame < Math.round(l.start * 30) + Math.max(1, Math.round(l.duration * 30))
export const cameraAt = (layers, frame) => {
  const l = layers.findLast((l) => l.type === 'Camera' && active(l, frame))
  return l
    ? pose(l, (frame - Math.round(l.start * 30)) / 30)
    : { x: 540, y: 960, angle: 0, scale: 1, blur: 0 }
}
export const screen = (l) =>
  l.screen ?? (l.type === 'Caption' || l.type === 'Glow')
export const sound = (name, start, gain) =>
  layer('Audio', start, cue(name, start, gain))
export const graphicTypes = [
  'Product3D',
  'Card3D',
  'Pointer',
  'Orbit',
  'Documents',
  'Router',
  'Delivery',
  'Storm',
  'Chat',
  'Counter',
  'Icon',
  'Catalog',
]
export const quickSounds = {
  Product3D: 'sweep',
  Card3D: 'pop',
  Pointer: 'click',
  Chat: 'type',
  Delivery: 'notify',
  Orbit: 'sweep',
  Documents: 'sweep',
  Router: 'pop',
  Storm: 'rush',
  Focus: 'lock',
  Bubble: 'pop',
  Icon: 'click',
  Camera: 'sweep',
  Counter: 'click',
  Glow: 'stamp',
}
export function volumeAt(l, f, mix = {}, voices = []) {
  const t = f / 30
  let gain = (mix[l.bus || 'Media'] ?? 1) * (l.volume ?? 1)
  if (l.fadeIn) gain *= clamp(t / l.fadeIn)
  if (l.fadeOut) gain *= clamp((l.duration - t) / l.fadeOut)
  if (l.duck && l.bus !== 'Voice') {
    const time = l.start + t
    const depth = voices.reduce(
      (v, q) =>
        Math.max(
          v,
          Math.min(
            clamp((time - q.start + 0.15) / 0.15),
            clamp((q.start + q.duration + 0.32 - time) / 0.32),
          ),
        ),
      0,
    )
    gain *= 1 - 0.74 * depth
  }
  return clamp(gain)
}
