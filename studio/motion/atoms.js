import { stageParts, artParts } from './parts-stage.js'
import { layer, blank, round, sound } from '../system/model.js'
const blue = '#215aea',
  ink = '#121a38',
  white = '#ffffff'
export const moves = ['Float', 'Pulse', 'Orbit', 'Sweep', 'Resolve', 'Bounce']
export function motionKeys(
  l,
  move,
  { phase = 0, radius = 180, turns = 1 } = {},
) {
  if (!moves.includes(move) || l.type === 'Audio')
    throw Error('Choose a visual motion')
  const count = move === 'Orbit' ? 48 : 12
  return Array.from({ length: count + 1 }, (_, i) => {
    const u = i / count,
      t = l.duration * u,
      a = 2 * Math.PI * (phase + u * turns)
    switch (move) {
      case 'Orbit':
        return {
          t,
          x: l.x + radius * Math.cos(a),
          y: l.y + radius * Math.sin(a),
        }
      case 'Float':
        return {
          t,
          y: l.y + 28 * Math.sin(a),
          angle: l.angle + 4 * Math.sin(a),
        }
      case 'Sweep':
        return { t, x: l.x + radius * (2 * u - 1) }
      case 'Pulse':
        return { t, scale: l.scale * (1 + 0.16 * Math.sin(a)) }
      case 'Resolve':
        return {
          t,
          blur: l.blur + 24 * Math.max(0, 1 - 4 * u),
          scale: l.scale * (1 + 0.33 * Math.max(0, 1 - 4 * u)),
        }
      case 'Bounce':
        return {
          t,
          y: l.y - 140 * Math.abs(Math.sin(3 * Math.PI * u)) * (1 - u) ** 2,
        }
    }
  })
}
export const atoms = {
  ...artParts,
  Sphere: ['Image', { src: 'assets/visuals/nova-sphere.svg', width: 186 }, 'Float'],
  Aurora: [
    'Image',
    {
      src: 'assets/visuals/nova-aurora.svg',
      radius: 0,
      width: 1080,
      y: 960,
      effect: 'None',
      exit: 'None',
    },
  ],
  Ring: ['Image', { src: 'assets/visuals/nova-ring.svg', width: 750 }],
  Panel: [
    'Box',
    { width: 900, height: 510, radius: 54, fill: white, shadow: true },
  ],
  Track: ['Box', { width: 760, height: 50, radius: 16, fill: '#e9effa' }],
  Segment: ['Box', { width: 300, height: 50, radius: 16, fill: blue }],
  Playhead: ['Box', { width: 7, height: 270, radius: 3, fill: ink }, 'Sweep'],
  Bar: ['Box', { width: 23, height: 150, radius: 12, fill: blue }, 'Pulse'],
  Dot: ['Box', { width: 22, height: 22, radius: 12, fill: '#ff805f' }],
  Badge: [
    'Text',
    {
      text: 'STEP 01',
      width: 245,
      size: 38,
      weight: 800,
      pad: 15,
      radius: 60,
      fill: blue,
      color: white,
      shadow: true,
    },
  ],
  Word: [
    'Text',
    { text: 'Create', size: 118, width: 960, weight: 900, color: blue },
    'Resolve',
  ],
  Label: ['Text', { text: 'Your next idea', width: 820, size: 49, color: ink }],
  Avatar: [
    'Text',
    {
      text: 'M',
      size: 52,
      width: 110,
      pad: 23,
      radius: 80,
      fill: '#512ec2',
      color: white,
      shadow: true,
    },
    'Float',
  ],
  Button: [
    'Text',
    {
      text: 'Generate →',
      width: 308,
      size: 36,
      pad: 22,
      radius: 60,
      color: white,
      fill: blue,
      shadow: true,
    },
    'Bounce',
  ],
}
export function atom(name, start = 0, options = {}) {
  if (!Object.hasOwn(atoms, name)) throw Error('Unknown atom ' + name)
  const [type, defaults, preset] = atoms[name],
    { move = preset, motion, ...props } = options
  const l = layer(type, round(start), {
    effect: 'Pop',
    exit: 'Fade',
    text: name,
    ...defaults,
    ...props,
  })
  if (move && !props.keys) {
    l.keys = motionKeys(l, move, motion)
    l.ease = 'Linear'
  }
  return l
}
export const assemblies = ['Timeline', 'Waveform', 'Profiles', 'Feedback']
export function assemble(name, start = 0, options = {}) {
  if (
    !assemblies.includes(name) ||
    !Number.isFinite(options.duration ?? 4) ||
    (options.duration ?? 4) < 1
  )
    throw Error('Choose a layout and at least one second')
  return stageParts(atom, name, start, options)
}
export function atomReel({ withSound = true, portraits } = {}) {
  const layers = assemblies.flatMap((name, i) =>
    assemble(name, i * 4, { linked: true, portraits }),
  )
  if (withSound)
    for (const [cue, at, gain] of [
      ['sweep', 0, 0.16],
      ['pop', 0.51, 0.16],
      ['pop', 0.72, 0.12],
      ['click', 1.05, 0.12],
      ['sweep', 1.73, 0.11],
      ['lock', 2.46, 0.21],
      ['sweep', 3.48, 0.2],
      ['pop', 4.24, 0.15],
      ['click', 4.77, 0.12],
      ['click', 6.39, 0.23],
      ['notify', 6.5, 0.15],
      ['sweep', 7.59, 0.22],
      ['stamp', 8.43, 0.16],
      ['pop', 8.68, 0.09],
      ['pop', 8.91, 0.12],
      ['pop', 9.19, 0.085],
      ['sweep', 11.72, 0.15],
      ['pop', 12.38, 0.13],
      ['pop', 12.57, 0.11],
      ['pop', 12.78, 0.08],
      ['notify', 14.38, 0.17],
    ])
      layers.push(sound(cue, round(at), gain * 4))
  return {
    ...blank,
    name: 'Motion parts · Studio cut',
    seconds: 16,
    bg: '#f2f6ff',
    dots: false,
    layers,
  }
}
export function reusePart(source, start = 0) {
  return {
    ...structuredClone(source),
    id: crypto.randomUUID(),
    start: round(start),
    hidden: false,
  }
}
