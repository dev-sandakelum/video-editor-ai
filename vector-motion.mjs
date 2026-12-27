export const loops = [
  'Still',
  'Nod',
  'Float',
  'Tap',
  'Breathe',
  'Pulse',
  'Spin',
]
export function vectorPose(l, t) {
  const cycles = t / l.period + l.phase,
    wave = Math.sin(2 * Math.PI * cycles),
    amp = l.amount
  const state = { angle: 0, y: 0, scale: 1, opacity: 1 }
  switch (l.loop) {
    case 'Nod':
      state.angle = wave * amp
      break
    case 'Float':
      state.y = wave * amp
      break
    case 'Tap':
      state.angle = amp * Math.max(0, wave) ** 3
      break
    case 'Breathe':
      state.scale = 1 + (wave * amp) / 100
      break
    case 'Pulse':
      state.opacity = 1 - ((1 - wave) * amp) / 200
      break
    case 'Spin':
      state.angle = 360 * cycles
      break
  }
  return state
}
export function wordStyle(l) {
  return {
    x: '50%',
    y: l.size * 0.92,
    textAnchor: 'middle',
    fontFamily: 'Arial, sans-serif',
    fontWeight: 700,
    fontSize: l.size,
    letterSpacing: -0.047 * l.size,
    fill: l.color,
    stroke: l.color,
    strokeWidth: l.size * 0.022,
    textLength: l.width * 0.946,
    lengthAdjust: 'spacingAndGlyphs',
  }
}
export function wordSvg(l) {
  const attrs = Object.entries(wordStyle(l))
    .map(([k, v]) => {
      const name = ['textLength', 'lengthAdjust'].includes(k)
        ? k
        : k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
      return name + '="' + escapeXml(v) + '"'
    })
    .join(' ')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    Number(l.width) +
    '" height="' +
    l.size * 1.25 +
    '"><text ' +
    attrs +
    '>' +
    escapeXml(l.text) +
    '</text></svg>'
  )
}
function escapeXml(v) {
  return String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
