import fs from 'node:fs'
const marker = new URL('../.nova-external-audio/', import.meta.url)
export function audioMode() {
  return process.env.NOVA_EXTERNAL_AUDIO === '1' || fs.existsSync(marker)
    ? 'external'
    : 'auto'
}
export function setAudioMode(mode) {
  if (mode === 'external') fs.mkdirSync(marker, { recursive: true })
  else if (mode === 'auto') {
    if (process.env.NOVA_EXTERNAL_AUDIO === '1')
      throw Error('NOVA_EXTERNAL_AUDIO=1 locks external mode')
    if (fs.existsSync(marker)) fs.rmdirSync(marker)
  } else throw Error('Choose external or auto')
  return audioMode()
}
export function requireSpeechGeneration() {
  if (audioMode() === 'external')
    throw Error('External audio only. Import a recording on the Voice track.')
}
