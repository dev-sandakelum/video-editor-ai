import { writeFileSync } from 'node:fs'
import { narrate } from '../studio/audio.mjs'

// Only original, public demo copy is sent to Edge.
const script = [
  [0.46, 3.25, 'Plan a trip to the Italian coast.'],
  [4.4, 3.5, 'Turn your phone for a wider view.'],
  [8.75, 3.45, 'Keep your tickets, maps and photos together.'],
  [12.95, 3.25, 'Open the same trip on your desktop.'],
  [16.65, 2.65, 'Pick up where you left off.'],
  [19.9, 2.9, 'Roam. Your trip in one place.'],
]
const clips = []
for (const [start, slot, text] of script) {
  const layers = await narrate({
    text,
    start,
    slot,
    engine: 'edge',
    rate: '+3%',
    voice: 'en-US-AriaNeural',
    style: {
      y: 1570,
      color: '#152452',
      highlight: '#172856',
      accent: '#ffffff',
      size: 56,
      weight: 700,
    },
  })
  console.log(start, layers[0].duration, layers.map((x) => x.text).join(' | '))
  clips.push(...layers.map(({ id, ...l }) => l))
}
writeFileSync(
  'examples/product-voice.json',
  JSON.stringify(clips, null, 2) + '\n',
)
