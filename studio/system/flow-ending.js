import fs from 'node:fs'
import { layer, sound, round } from './model.js'
export const flowArt = fs.existsSync(
  new URL('../../assets/flow-portrait.png', import.meta.url),
)
  ? 'flow-portrait.png'
  : 'assets/visuals/parts-mark.svg'
export function withFlowEnding(project, options = {}) {
  const at = round(project.seconds - 0.4)
  const end = layer('Flow', at, { art: flowArt, ...options, effect: 'Fade' })
  return {
    ...project,
    name: project.name + ' · Flow',
    seconds: round(at + end.duration),
    layers: [
      ...project.layers,
      end,
      ...[
        sound('sweep', at, 0.17),
        sound('notify', round(at + end.duration * 0.29), 0.12),
        sound('sweep', round(at + end.duration * 0.83), 0.21),
        sound('stamp', round(at + end.duration * 0.905), 0.15),
      ].filter((c) => c.start + c.duration <= at + end.duration),
    ],
  }
}
