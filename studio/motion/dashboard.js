import { layer, blank, sound } from '../system/model.js'
export const modes = [
  'Showcase',
  'Tour',
  'Ribbon',
  'Tunnel',
  'Apps',
  'Connect',
  'Folder',
]
export function motionReel() {
  return {
    ...blank,
    name: 'Dashboard motion · Four studies',
    seconds: 22,
    dots: false,
    layers: ['Tunnel', 'Apps', 'Connect', 'Folder'].flatMap((mode, i) => {
      const start = i * 5.5
      return [
        dashboard('', {
          mode,
          start,
          duration: 5.5,
          effect: i ? 'Fade' : 'None',
          zoom: 1,
        }),
        sound('sweep', start, 0.16),
        sound(
          ['sweep', 'click', 'pop', 'click'][i],
          start + [3.5, 3.22, 2.5, 3.65][i],
          0.18,
        ),
      ]
    }),
  }
}
export function panels(l) {
  if (l.regions?.length) return l.regions
  return Array.from({ length: l.rows * l.columns }, (_, i) => [
    (i % l.columns) / l.columns,
    Math.floor(i / l.columns) / l.rows,
    1 / l.columns,
    1 / l.rows,
  ])
}
export function dashboard(art = '', options = {}) {
  const { start = 0, ...rest } = options
  return layer('Dashboard', start, { art, ...rest })
}
export function demoDashboard() {
  return {
    ...blank,
    name: 'Pulse · Dashboard tour',
    seconds: 15,
    dots: false,
    bg: '#dfe1ef',
    layers: [
      dashboard(),
      ...[
        ['sweep', 0],
        ['pop', 0.62],
        ['click', 1.2],
        ['sweep', 2.5],
        ['sweep', 5.1],
        ['sweep', 7.64],
        ['sweep', 10.6],
        ['notify', 12.9],
        ['sweep', 14.35],
      ].map(([s, t]) => sound(s, t, 0.14)),
    ],
  }
}
