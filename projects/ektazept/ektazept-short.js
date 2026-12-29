// By Four • 15 second ad. Recut the editable master without flattening graphics.
import full from './main.js'
import { splitClip, round, sound, withBackgroundMusic } from '../../studio/system/api.js'
const layers = []
function take(start, from, to, keep = true) {
  for (let l of full.layers) {
    if (
      l.bus === 'Bed' ||
      l.start >= to - 0.001 ||
      l.start + l.duration <= from + 0.001
    )
      continue
    if (!keep && (l.bus === 'Voice' || l.type === 'Caption')) continue
    if (l.start < from - 0.001) l = splitClip(l, from)[1]
    if (l.start + l.duration > to + 0.001) l = splitClip(l, to)[0]
    layers.push({ ...l, start: round(start + l.start - from) })
  }
}
take(0, 0, 3)
take(3, 13.7, 20)
take(9.3, 37.65, 39.35, false)
take(11, 41, 45)
layers.push(sound('sweep', 2.78, 0.16), sound('sweep', 10.78, 0.15))
export default withBackgroundMusic(
  { ...full, name: 'Ektazept — By Four • 15s', seconds: 15, layers },
  'projects/ektazept/assets/bed-short.wav',
)
