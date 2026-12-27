import { narrate } from '../studio/audio.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { scenes } from '../scenes.mjs'
const lines = JSON.parse(readFileSync('examples/showcase-lines.json'))
if (lines.length !== scenes.length) throw Error('One line required per scene')
const clips = []
for (const [i, text] of lines.entries()) {
  const layers = await narrate({
    text,
    engine: 'edge',
    rate: '+6%',
    start: 0.14,
    slot: scenes[i].seconds - 0.2,
  })
  console.log(i, layers[0].duration, layers.map((x) => x.text).join(' | '))
  clips.push(layers.map(({ id, ...rest }) => rest))
}
writeFileSync('examples/voices.json', JSON.stringify(clips, null, 2))
