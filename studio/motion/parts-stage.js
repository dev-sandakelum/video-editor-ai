import { clamp, round } from '../system/model.js'
const tau = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos
const white = '#ffffff',
  ink = '#0a1126',
  blue = '#174aed'
const ease = (t, start, end) => {
  const x = clamp((t - start) / (end - start))
  return x * x * (3 - 2 * x)
}
const spring = (t, start, span = 0.65) => {
  const x = clamp((t - start) / span)
  return 1 - Math.pow(1 - x, 3) * cos(6 * x)
}
const mix = (a, b, u) => a + (b - a) * u
const round3 = (x) => Math.round(x * 1000) / 1000
const src = (name) => 'assets/visuals/parts-' + name + '.svg'
export const artParts = Object.fromEntries(
  Object.entries({
    Mist: ['mist', 1080],
    Bloom: ['bloom', 1080],
    Hub: ['core', 340],
    Microphone: ['mic', 200],
    Cursor: ['arrow', 90],
    Spark: ['blade', 105],
    Pearl: ['sun', 116],
    Landscape: ['peak', 660],
    Trim: ['cuts', 96],
    Approved: ['tick', 96],
    Portrait: ['face0', 140],
    Signal: ['signal', 130],
    Meter: ['mark', 80],
  }).map(([name, [file, width]]) => [
    name,
    ['Image', { src: src(file), width, radius: 0, y: 960 }],
  ]),
)

// A shared four-second timebase keeps adjacent layers attached during a move.
// Bake the paths into ordinary editor keys, with clip-relative times.
export function stageParts(
  atom,
  name,
  start,
  { duration = 4, accent = blue, linked = false, portraits = [] } = {},
) {
  const layers = []
  const origin = round(start),
    length = round(start + duration) - origin
  const push = (kind, props, animate, from = 0, until = 4) => {
    const begin = round(origin + (length * from) / 4)
    const end = round(origin + (length * until) / 4)
    const clip = atom(kind, begin, {
      move: null,
      shadow: false,
      effect: 'None',
      exit: 'None',
      ease: 'Linear',
      duration: round(end - begin),
      ...props,
    })
    if (animate) {
      const frames = Math.round(clip.duration * 30)
      let last = '',
        constant = false
      for (let i = 0; i <= frames; i += 1) {
        if (i % 2 && i !== frames && kind !== 'Bar') continue
        const t = ((begin - origin + i / 30) / length) * 4
        const key = animate(t, clip)
        for (const k in key) key[k] = round3(key[k])
        const signature = JSON.stringify(key)
        if (last === signature && constant) clip.keys.pop()
        constant = last === signature
        clip.keys.push({ t: i / 30, ...key })
        last = signature
      }
    }
    layers.push(clip)
  }
  const txt = (text, x, y, size, options, fn, from = 0, until = 4) =>
    push(
      'Label',
      { text, x, y, size, color: ink, tracking: -size * 0.03, ...options },
      fn,
      from,
      until,
    )
  const box = (
    text,
    x,
    y,
    width,
    height,
    fill,
    options,
    fn,
    from = 0,
    until = 4,
  ) =>
    push(
      'Panel',
      { text, x, y, width, height, fill, radius: 20, ...options },
      fn,
      from,
      until,
    )
  const face = (i) => portraits[i] || src('face' + i)
  const portrait = (i, fn) =>
    push(
      'Portrait',
      {
        text: 'Profile ' + (i + 1),
        src: face(i),
        width: 136,
        height: 136,
        fit: 'Cover',
        radius: 68,
        shadow: true,
      },
      fn,
    )
  const first = name === 'Timeline',
    second = name === 'Waveform'
  if (first || second) {
    const clock = (t) => t + (linked && second ? 4 : 0)
    push('Mist', {})
    for (const [i, [x, y, width, blur]] of [
      [-53, 860, 242, 3],
      [1040, 307, 238, 1],
      [1043, 1610, 378, 6],
      [806, 1660, 288, 0],
      [49, 203, 134, 8],
    ].entries()) {
      push('Sphere', { x, y, width, blur, radius: 500, shadow: true }, (t) => ({
        y: y + 43 * sin(clock(t) * 1.25 + i * 2),
        x: x + 25 * cos(clock(t) * 1.4 + i),
        scale: 1 + 0.05 * sin(i + clock(t)),
      }))
    }
    for (const [i, [x, y, w]] of [
      [151, 1571, 94],
      [936, 1464, 76],
      [91, 620, 58],
    ].entries()) {
      push(i === 0 ? 'Pearl' : 'Spark', { x, y, width: w }, (t) => ({
        angle: clock(t) * 32 + i * 42,
        y: y + 26 * cos(clock(t) * 2 + i),
        scale: 0.92 + 0.15 * sin(clock(t) * 3 + i),
      }))
    }
    for (const [i, fill] of [
      '#ff5654',
      '#367cf9',
      '#ffce39',
      '#22c18f',
    ].entries()) {
      const sign = i < 2 ? -1 : 1
      box(
        'Ribbon',
        540 + sign * 542,
        1360 + (i % 2) * 96,
        226,
        65,
        fill,
        { radius: 50 },
        (t) => ({
          angle: (i % 2 ? -36 : 36) * sign + 5 * cos(clock(t) * 2),
          y: 1430 + (i % 2) * 96 + 42 * sin(clock(t) * 1.6 + sign),
        }),
      )
    }
    const small = (t) => ({
      scale: 0.96 + 0.04 * spring(clock(t), 0),
      opacity: linked && second ? 1 : ease(t, -0.12, 0.2),
    })
    box(
      'Brand pill',
      540,
      163,
      420,
      89,
      white,
      { radius: 60, shadow: true },
      small,
    )
    push('Meter', { x: 405, y: 163, width: 43 }, small)
    txt('Nova Studio', 580, 161, 38, { width: 280, weight: 750 }, small)
    const leave = (t) => (linked && first ? ease(t, 3.38, 3.95) : 0)
    const intro = (delay, shift) => (t, l) => {
      const rise = spring(t, delay, 0.83),
        hide = leave(t)
      return {
        y: l.y + shift * (1 - rise) - 93 * hide,
        scale: 1 - 0.2 * (1 - rise) + hide * 0.18,
        opacity: ease(t, delay, delay + 0.25) * (1 - hide),
        blur: 15 * (1 - ease(t, delay, delay + 0.3)) + 12 * hide,
      }
    }
    txt(
      first ? 'Cut the' : 'Add a',
      540,
      353,
      95,
      { weight: 750, tracking: -5 },
      intro(0.02, 70),
    )
    txt(
      first ? 'footage.' : 'voiceover.',
      540,
      498,
      first ? 182 : 165,
      {
        width: 1030,
        weight: 900,
        tracking: -9,
        color: '#0f3bdd',
        gradient: true,
        endColor: '#64aeff',
      },
      intro(0.16, 118),
    )
    if (first) {
      const lift = (t) => spring(t, 0.24, 1.04),
        zoom = (t) => (linked ? ease(t, 3.32, 4) : 0)
      // Keep the audio track anchored while the rest of the editor moves past it.
      const panel =
        (fn = () => ({})) =>
        (t, l) => {
          const k = fn(t, l),
            a = lift(t),
            z = zoom(t)
          const s =
            (0.76 + 0.24 * a) * (1 + 0.045 * ease(t, 1, 3)) * (1 + 0.9 * z)
          return {
            ...k,
            x: 540 + ((k.x ?? l.x) - 540) * s,
            y: 1040 + (l.y - 1040) * s + 215 * (1 - a) - 192 * z,
            scale: s * (k.scale ?? 1),
            opacity: (k.opacity ?? 1) * ease(t, 0.22, 0.55) * (1 - z),
            blur: 10 * z,
          }
        }
      box(
        'Editor',
        540,
        1040,
        904,
        582,
        white,
        { radius: 50, shadow: true },
        panel(),
      )
      ;['#ff5b61', '#ffbd32', '#15c48e'].forEach((fill, i) =>
        push('Dot', { x: 164 + i * 33, y: 824, fill }, panel()),
      )
      txt('coastline.mp4', 540, 822, 37, { width: 405, weight: 700 }, panel())
      txt('▶   00:12', 842, 822, 30, { color: accent, width: 180 }, panel())
      box('Divider', 540, 882, 788, 3, '#e9eef9', {}, panel())
      for (let i = 0; i < 16; i++)
        box(
          'Tick',
          166 + 50 * i,
          918,
          3,
          i % 3 ? 11 : 22,
          '#bdc9e0',
          {},
          panel(),
        )
      for (const y of [998, 1104, 1205])
        push(
          'Track',
          { width: 796, height: 76, x: 540, y, fill: '#eef2fa' },
          panel(),
        )
      const split = (t) => ease(t, 2.47, 2.83)
      push(
        'Landscape',
        { x: 419, y: 998, width: 540, radius: 14 },
        panel((t) => ({ scale: spring(t, 0.49), x: 419 - 13 * split(t) })),
      )
      push(
        'Segment',
        { x: 813, y: 998, width: 228, height: 76, fill: '#10bc99' },
        panel((t) => ({ scale: spring(t, 0.66), x: 813 + 14 * split(t) })),
      )
      for (const [i, [x, w, c]] of [
        [185, 365, '#ffbe32'],
        [550, 264, '#fc616e'],
      ].entries()) {
        push(
          'Segment',
          { x: x + w / 2, y: 1104, width: w, height: 72, fill: c },
          panel((t) => {
            const n = Math.max(1, w * ease(t, 0.77 + i * 0.15, 1.32 + i * 0.14))
            return { width: n, x: x + n / 2 + (i ? 24 : -15) * split(t) }
          }),
        )
      }
      const play = (t) =>
        188 + 362 * ease(t, 0.95, 2.35) + 306 * ease(t, 2.81, 3.85)
      push(
        'Playhead',
        { y: 1093, height: 326, width: 6 },
        panel((t) => ({
          x: play(t),
          opacity: ease(t, 0.8, 1) * (1 - zoom(t)),
        })),
      )
      box(
        'Scrubber',
        540,
        937,
        39,
        30,
        ink,
        { radius: 9 },
        panel((t) => ({ x: play(t), opacity: ease(t, 0.8, 1) })),
      )
      const scissors = (t) => {
        const a = spring(t, 1.28),
          hit = sin(Math.PI * ease(t, 2.36, 2.61))
        return {
          x: 882 + 60 * (1 - a),
          y: 678 - 80 * (1 - a) + 10 * sin(t * 3),
          scale: Math.max(0.01, a - 0.12 * hit),
          angle: 10 - 21 * hit,
          opacity: ease(t, 1.28, 1.55) * (1 - zoom(t)),
        }
      }
      box(
        'Cut tool',
        882,
        736,
        158,
        158,
        white,
        { radius: 42, shadow: true },
        scissors,
      )
      push('Trim', { x: 882, y: 736, width: 96 }, scissors)
      push(
        'Cursor',
        { width: 93 },
        (t) => {
          const fly = ease(t, 1.54, 2.34),
            tap = sin(Math.PI * ease(t, 2.36, 2.61)),
            away = ease(t, 2.63, 3.28)
          return {
            x: mix(1045, 940, fly) - 120 * sin(fly * Math.PI) + 100 * away,
            y: mix(1350, 746, fly) + 12 * tap + 64 * away,
            scale: 1 - 0.2 * tap,
            angle: -7 + 24 * away,
            opacity: ease(t, 1.51, 1.75) * (1 - away),
          }
        },
        1.5,
        3.33,
      )
    } else {
      const tap = (t) => sin(Math.PI * ease(t, 2.29, 2.62))
      const mic = (t) => ({
        scale: Math.max(0.01, spring(t, 0.15, 0.85)) * (1 - 0.1 * tap(t)),
        y: 849 + 70 * (1 - spring(t, 0.15, 0.85)) + 8 * sin(t * 4),
        opacity: ease(t, 0.15, 0.4),
      })
      push('Microphone', { width: 146 }, mic)
      for (const side of [-1, 1])
        for (let i = 0; i < 2; i++) {
          push('Signal', { width: 130, angle: side === 1 ? 0 : 180 }, (t) => {
            const a = ((t + 0.29 * i) % 0.8) / 0.8
            return {
              x: 540 + side * (70 + 80 * a),
              y: 819,
              scale: 0.52 + 0.57 * a,
              opacity:
                sin(a * Math.PI) * ease(t, 0.7, 1.2) * (1 - ease(t, 2.3, 2.6)),
            }
          })
        }
      const control = (t, l) => {
        const show = spring(t, 0.53, 0.83),
          out = ease(t, 2.39, 2.65)
        return {
          y: l.y + 85 * (1 - show),
          scale: Math.max(0.01, show * (1 - 0.12 * tap(t))),
          opacity: ease(t, 0.53, 0.76) * (1 - out),
        }
      }
      push(
        'Button',
        {
          text: 'Save audio',
          y: 1405,
          width: 354,
          pad: 27,
          radius: 90,
          fill: accent,
          shadow: true,
        },
        control,
        0,
        2.68,
      )
      push(
        'Approved',
        { x: 540, y: 1405, width: 112 },
        (t) => ({
          scale: Math.max(0.01, spring(t, 2.42)),
          opacity: ease(t, 2.42, 2.66),
        }),
        2.4,
      )
      push(
        'Cursor',
        { width: 96 },
        (t) => {
          const f = ease(t, 1.42, 2.27),
            out = ease(t, 2.52, 2.99)
          return {
            x: 917 - 256 * f + 98 * out,
            y: 1613 - 153 * f - 77 * sin(Math.PI * f) + 14 * tap(t) + 108 * out,
            angle: -12 * f,
            scale: 1 - 0.17 * tap(t),
            opacity: ease(t, 1.42, 1.66) * (1 - out),
          }
        },
        1.4,
        3.03,
      )
    }
    // The last little meter on the timeline becomes a full-width waveform.
    for (let i = 0; i < 26; i++) {
      const j = i - 12.5
      push(
        first ? 'Track' : 'Bar',
        {
          text: first ? 'Level ' + (i + 1) : 'Bar',
          x: 540 + j * (first ? 26 : 36),
          y: first ? 1205 : 1168,
          width: first ? 16 : 23,
          height: 26,
          radius: 18,
          fill: accent,
        },
        (t) => {
          const z =
            first && linked
              ? ease(t, 3.29, 4)
              : first
                ? 0
                : linked
                  ? 1
                  : ease(t, 0, 0.61)
          const h = clock(t)
          const wave =
            (0.48 + 0.52 * Math.abs(sin(i * 1.77 + h * 7))) *
            (0.43 + 0.57 * cos(j * 0.27 + h * 3.4) ** 2)
          const appear = ease(t, 0.91 + i * 0.011, 1.34 + i * 0.011)
          const fade = second ? ease(t, 2.17, 2.63) : 0
          const level =
            (1 - fade) *
            (0.68 + 0.32 * cos(j * 0.17)) *
            (0.83 + 0.17 * sin(h * 9))
          return {
            x: 540 + j * mix(26, 36, z),
            y: mix(1212, 1150, z),
            width: mix(16, 23, z),
            height: 14 + mix(53, 355, z) * wave * level,
            opacity: first ? appear : linked ? 1 : z,
          }
        },
      )
    }
    if (second && linked)
      push(
        'Hub',
        { width: 364, x: 540, y: 1405 },
        (t) => {
          const f = ease(t, 3.16, 4)
          return {
            scale: 0.03 + 6.3 * f * f * f,
            y: 1405 - 445 * f * f,
            opacity: ease(t, 3.05, 3.29),
          }
        },
        3,
      )
  } else {
    survey({ name, linked, txt, box, push, portrait })
  }
  return layers
}
function survey({ name, linked, txt, box, push, portrait }) {
  const orbit = name === 'Profiles'
  const time = (t) => t + (orbit || !linked ? 0 : 4)
  push('Bloom', {}, (t) => ({
    x: 540 + 64 * sin(time(t) * 0.86),
    y: 960 + 63 * cos(time(t)),
    scale: 1.18 + 0.05 * sin(time(t) * 2),
  }))
  // Orbital position is evaluated on both sides of the edit.
  const location = (i, t) => {
    const r = i % 2 ? 448 : 294
    const a = tau * (i / 6 + 0.02 + (i % 2 ? -0.071 : 0.091) * t)
    const k = 1 + 0.45 * (1 - ease(t, 0.1, 2.18))
    return {
      x: 540 + k * r * cos(a),
      y: 960 + k * r * sin(a),
      scale: (i % 2 ? 0.92 : 1.06) * k,
    }
  }
  if (orbit) {
    for (const [i, r] of [294, 448, 633].entries()) {
      push('Ring', { width: r * 2, y: 960 }, (t) => ({
        scale: 1 + 0.45 * (1 - ease(t, 0.1, 2.18)),
        opacity:
          (i === 2 ? 0.34 : 0.8) *
          ease(t, 0.09, 0.62) *
          (linked ? 1 - ease(t, 3.45, 4) : 1),
      }))
    }
    for (let i = 0; i < 7; i++) {
      const point = (t) => (tau * i) / 7 + t * 0.18
      push(
        'Dot',
        { width: 50, height: 50, radius: 32, fill: white, blur: 5 },
        (t) => ({
          x: 540 + 620 * cos(point(t)),
          y: 960 + 620 * sin(point(t)),
          opacity: 0.28 * ease(t, 0.5, 1.33) * (1 - ease(t, 3.44, 4)),
        }),
      )
    }
    const hub = (t) => {
      const out = linked ? ease(t, 3.46, 4) : 0
      return {
        scale:
          1 +
          (linked ? 5.33 : 1.3) * (1 - ease(t, 0, 0.92)) ** 3 -
          0.18 * sin(Math.PI * ease(t, 0.22, 0.94)) -
          0.57 * out,
        y: 960 - 132 * out,
        opacity: 1 - out,
        blur: 18 * out,
      }
    }
    push('Hub', { width: 364 }, hub)
    const center = (t) => ({
      ...hub(t),
      scale: 1 + 0.2 * (1 - ease(t, 0.35, 0.87)),
      opacity: ease(t, 0.34, 0.72) * hub(t).opacity,
    })
    txt(
      'Team\nreview',
      540,
      960,
      63,
      { width: 330, tracking: -3, weight: 800, color: white },
      center,
    )
    for (let i = 0; i < 6; i++)
      portrait(i, (t) => {
        const u = 0.23 + 0.137 * i,
          s = spring(t, u, 0.78),
          pos = location(i, t)
        return {
          ...pos,
          scale: Math.max(0.01, s * pos.scale),
          opacity: ease(t, u, u + 0.4),
          blur: 12 * (1 - ease(t, u, u + 0.43)),
        }
      })
  } else {
    const feedback = [
      ['Maya', 'Love the opening shot.', '#3a41bf'],
      ['Jules', 'Trim the first two seconds.', '#2b6977'],
      ['Ada', 'Keep the ocean sounds.', '#5849ce'],
      ['Noor', 'The colors look great!', '#ab4a2d'],
      ['Emi', 'Can we add captions?', '#9a3578'],
      ['Leo', 'Ready to publish.', '#11644d'],
    ]
    // Match each incoming portrait with a nearby row to avoid crossing paths.
    const order = feedback
      .map((_, i) => i)
      .sort((a, b) => location(a, 4).y - location(b, 4).y)
    const cards = order.map((i, row) => {
      const [user, body, color] = feedback[i]
      const delay = row * 0.105
      const side = row % 2 ? 1 : -1
      const arrival = (t) => spring(t, delay, 1.43)
      const frame = (t) => {
        const a = arrival(t),
          drift = ease(t, 0.77, 3.9),
          finish = ease(t, 2.03, 3.18)
        const focus = i === 5
        const s = 1 + (focus ? 0.22 : -0.062) * finish
        return {
          x:
            540 +
            side *
              (70 + 49 * sin(row * 4 + t * 0.76)) *
              (focus ? 1 - finish : 1) +
            side * 325 * (1 - a),
          y:
            511 +
            row * 222 +
            438 * (1 - a) -
            drift * 64 +
            finish * (row < 2 ? -19 : row === 2 ? 26 : 78),
          scale: s,
          blur:
            (!focus ? 5 * finish : 0) + 12 * (1 - ease(t, delay, delay + 0.68)),
          opacity:
            ease(t, delay + 0.09, delay + 0.61) *
            (1 - (focus ? 0 : 0.38) * finish),
        }
      }
      return { frame, user, body, color, i, delay }
    })
    for (const { frame, user, body, color, i, delay } of cards) {
      const together =
        (dx, dy, lag = 0) =>
        (t) => {
          const p = frame(t)
          return {
            ...p,
            x: p.x + dx * p.scale,
            y: p.y + dy * p.scale,
            opacity: p.opacity * ease(t, delay + lag, delay + lag + 0.29),
          }
        }
      box(
        user + ' card',
        540,
        960,
        782,
        184,
        white,
        { radius: 38, shadow: true },
        together(0, 0),
      )
      txt(
        user,
        540,
        960,
        31,
        { width: 550, align: 'left', color, weight: 700 },
        together(64, -34, 0.64),
      )
      txt(
        body,
        540,
        960,
        39,
        { width: 565, align: 'left', weight: 650 },
        together(71, 22, 0.71),
      )
      if (i === 5)
        push(
          'Approved',
          { width: 59 },
          (t) => {
            const p = together(320, 0)(t)
            return {
              ...p,
              scale: Math.max(0.01, p.scale * spring(t, 2.36)),
              opacity: ease(t, 2.36, 2.58),
            }
          },
          2.33,
        )
    }
    for (const { frame, i, delay } of cards)
      portrait(i, (t) => {
        const old = location(i, t + 4),
          p = frame(t),
          a = ease(t, delay, delay + 0.68)
        return {
          x: mix(old.x, p.x - 286 * p.scale, a),
          y: mix(old.y, p.y, a),
          scale: mix(old.scale, p.scale * 0.84, a),
          blur: p.blur * a,
          opacity: linked ? mix(1, p.opacity, a) : a * p.opacity,
        }
      })
    // Short radial accents emphasize approval, then clear the text.
    for (let i = 0; i < 9; i++) {
      const theta = (tau * i) / 9
      box(
        'Approval ray',
        540,
        960,
        12,
        49,
        ['#ffffff', '#11ceac', '#ffe596'][i % 3],
        { radius: 8 },
        (t) => {
          const p = cards[2].frame(t)
          const f = ease(t, 2.47, 3.12)
          return {
            x: p.x + 320 * p.scale + cos(theta) * (40 + 90 * f),
            y: p.y + sin(theta) * (40 + 90 * f),
            scale: Math.max(0.01, sin(Math.PI * f)),
            angle: (theta * 360) / tau + 90,
            opacity: sin(Math.PI * f),
          }
        },
        2.47,
        3.14,
      )
    }
    const heading = (t) => ({
      y: 224 + 102 * (1 - spring(t, 0.03, 0.95)),
      opacity: ease(t, 0.06, 0.47),
      blur: 12 * (1 - ease(t, 0.03, 0.48)),
    })
    txt(
      'Team feedback',
      540,
      224,
      98,
      { color: '#381455', tracking: -6, weight: 850, width: 1000 },
      heading,
    )
  }
}
