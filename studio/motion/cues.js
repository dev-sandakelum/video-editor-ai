export const cues = {
  pop: ['Bubble pop', 0.24],
  click: ['Soft click', 0.13],
  type: ['Keyboard', 1.2],
  sweep: ['Camera swish', 0.56],
  notify: ['Inbox alert', 0.82],
  stamp: ['Stamp', 0.38],
  rush: ['Message burst', 1.6],
  lock: ['Lock snap', 0.33],
}
export function cue(name, start, gain = 0.45) {
  const [text, duration] = cues[name]
  return {
    type: 'Audio',
    text,
    src: 'assets/effects/nova-fx-' + name + '.wav',
    start: Math.max(0, start),
    volume: gain,
    duration,
    bus: 'Effects',
  }
}
