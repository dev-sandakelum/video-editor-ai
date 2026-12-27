// Run from the project root. Edit the line and visual layers together.
import { blank, layer, sound, narrate, blue } from '../studio/api.mjs'
const text =
  'A worker handles the calculation while the server keeps listening.'
const voice = await narrate({ text, engine: 'windows', start: 0.2 })
const seconds = Math.ceil(voice[0].duration + 0.65)
export default {
  ...blank,
  name: 'Working in parallel',
  seconds,
  layers: [
    layer('Text', 0, {
      id: 'title',
      text: 'Divide the work',
      color: blue,
      y: 360,
      effect: 'Rise',
      duration: seconds,
    }),
    layer('Router', 0, {
      id: 'route',
      text: 'Server\nWorker\nResult',
      duration: seconds,
    }),
    sound('pop', 0.16, 0.18),
    ...voice,
  ],
}
