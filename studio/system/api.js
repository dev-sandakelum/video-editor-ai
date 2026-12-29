export { mcpGraphics, mcpGraphic, appStrip } from '../motion/shared-media.js'
export {
  blank,
  controlGlyphs,
  blue,
  pose,
  round,
  sound,
  voiceClips,
  musicMax,
  musicClips,
  volumeAt,
  voiceWindows,
  presets,
  fields,
  spatialFields,
  poseFields,
  productShots,
  cardFaces,
} from './model.js'
export { productMotion, progress } from '../motion/product-motion.js'
export { scenes, scene, showcase } from '../motion/scenes.js'
export { productShowcase } from '../motion/product-sample.js'
export {
  dashboard,
  demoDashboard,
  panels,
  modes,
  motionReel,
} from '../motion/dashboard.js'
export {
  svgPart,
  vectorPart,
  vectorParts,
  vectorScene,
  vectorShowcase,
} from '../motion/vectors.js'
export { loops, vectorPose, wordSvg } from '../motion/vector-motion.js'
export { captions, importAsset, narrate, probe, transcribe } from './audio.js'
export { assets, migrate, validate, version } from './project.js'
export { cues } from '../motion/cues.js'
export {
  withBackgroundMusic,
  mediaClip,
  transcribeClip,
  revise,
  splitClip,
} from './edit.js'

export { audioMode } from './audio-mode.js'
export {
  atom,
  atoms,
  motionKeys,
  moves,
  assemble,
  assemblies,
  atomReel,
} from '../motion/atoms.js'
export { reusePart } from '../motion/atoms.js'

export {
  assetPath,
  privateFolder,
  listAssets,
  currentScope,
} from './asset-store.js'
export { shareAsset } from './asset-library.js'

import { layer as createLayer } from './model.js'
import { flowArt } from './flow-ending.js'
export function layer(type, start, options) {
  return createLayer(
    type,
    start,
    type === 'Flow' ? { art: flowArt, ...options } : options,
  )
}
export { withFlowEnding } from './flow-ending.js'

export {
  interfaceScene,
  interfaceReel,
  interfaceScenes,
} from '../motion/interface.js'

export { socialIcon, socialIcons } from '../motion/social-icons.js'

export {fonts} from './fonts.js'
export {socialReel, socialScene, socialScenes} from '../motion/social-motion.js'
export {agentReel, agentScene, agentScenes} from '../motion/agent-motion.js'
