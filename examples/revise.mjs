// Re-edit the previous Node.js project non-destructively, including old untagged speech.
import { readFileSync } from 'node:fs'
import { migrate, revise, sound, layer } from '../studio/api.mjs'
const original = migrate(
  JSON.parse(readFileSync(new URL('../nodejs.json', import.meta.url), 'utf8')),
)
const next = revise(original, 'node3', { text: 'Who goes first?' })
next.name = 'Node.js — updated opening'
next.layers.push(
  layer('Icon', 0, {
    icon: 'Server',
    y: 895,
    width: 125,
    duration: 7.25,
    exit: 'Shrink',
  }),
  sound('pop', 0.18, 0.17),
  sound('click', 0.68, 0.22),
  layer('Camera', 0, {
    duration: 7.3,
    keys: [
      { t: 2, x: 540, y: 900, scale: 1.04 },
      { t: 7.25, x: 540, y: 960, scale: 1 },
    ],
  }),
)
export default next
