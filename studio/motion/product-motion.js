import { clamp, round, pose } from '../system/model.js'

export function ramp(u, a, b) {
  const x = clamp((u - a) / (b - a))
  return x * x * (3 - 2 * x)
}

export const progress = (l, t) =>
  clamp((l.phase || 0) + (t * l.speed) / (l.cycle || l.duration))

// Distances are stage pixels. Positive z is towards the viewer.
export function productMotion(l, t) {
  const u = progress(l, t)
  const s = l.motion ? u : l.phase
  const turn = ramp(s, 0.26, 0.72)
  const fan = ramp(s, 0.35, 0.5) * (1 - ramp(s, 0.58, 0.72))
  const overhead = ramp(s, 0.52, 0.94)
  const fold = ramp(s, 0.56, 0.83)
  return {
    s,
    turn,
    fan,
    overhead,
    fold,
    // Lift the handset through the turn so its far edge clears the desk.
    phoneY: -48 + 322 * fold - 114 * Math.sin(Math.PI * fold),
    tilt: Math.sin(2 * Math.PI * s),
    lift: Math.sin(3 * Math.PI * s),
    spin: 360 * turn - 16 + 20 * Math.sin(Math.PI * s),
    roll: -90 * turn + 5 * Math.sin(Math.PI * 2 * s),
  }
}

export function splitTimelineClip(l, at) {
  const d = round(at - l.start)
  if (d <= 0 || d >= l.duration) throw Error('Cut must be inside the clip')
  if (l.type === 'Caption' && l.times)
    throw Error('Rebuild timed caption phrases with captions()')
  const cut = pose(l, d)
  const spatial = ['Product3D', 'Card3D', 'Dashboard'].includes(l.type)
  const clock = spatial ? { cycle: l.cycle || l.duration } : {}
  return [
    {
      ...l,
      ...clock,
      duration: d,
      fadeOut: 0,
      exit: 'None',
      keys: [...l.keys.filter((k) => k.t < d), { t: d, ...cut }],
    },
    {
      ...l,
      ...clock,
      ...cut,
      ...(spatial && l.motion !== false ? { phase: progress(l, d) } : {}),
      ...(l.type === 'Pointer' ? { clickAt: l.clickAt - d } : {}),
      ...(l.type === 'Vector' ? { phase: (l.phase + d / l.period) % 1 } : {}),
      id: crypto.randomUUID(),
      start: round(l.start + d),
      duration: l.duration - d,
      offset: l.src ? l.offset + d : l.offset,
      keys: l.keys.filter((k) => k.t > d).map((k) => ({ ...k, t: k.t - d })),
      effect: 'None',
      fadeIn: 0,
    },
  ]
}
