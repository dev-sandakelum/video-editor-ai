import { spawn } from 'node:child_process'
import { assetPath } from './asset-store.mjs'
import '../paths.mjs'

// Detect audible runs in 20 ms blocks without storing or uploading the audio.
// Keep short breaths inside a phrase so the music doesn't pump between words.
async function scan(file) {
  const child = spawn(
    process.env.HYPERFRAMES_FFMPEG_PATH,
    [
      '-nostdin',
      '-loglevel',
      'error',
      '-i',
      file,
      '-map',
      '0:a:0',
      '-ac',
      '1',
      '-ar',
      '8000',
      '-f',
      's16le',
      'pipe:1',
    ],
    { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'], timeout: 120000 },
  )
  const closed = new Promise((resolve) => {
    child.once('error', () => resolve(false))
    child.once('close', (code) => resolve(code === 0))
  })
  let bytes = Buffer.alloc(0),
    frame = 0
  const spans = []
  function sample(block) {
    let energy = 0
    const count = Math.floor(block.length / 2)
    for (let i = 0; i < count; i++) energy += block.readInt16LE(i * 2) ** 2
    if (energy > count * 185 ** 2) {
      const last = spans.at(-1)
      if (last && frame - last[1] < 21) last[1] = frame + 1
      else spans.push([frame, frame + 1])
    }
    frame++
  }
  for await (const chunk of child.stdout) {
    bytes = bytes.length ? Buffer.concat([bytes, chunk]) : chunk
    while (bytes.length >= 320) {
      sample(bytes.subarray(0, 320))
      bytes = bytes.subarray(320)
    }
  }
  if (bytes.length) sample(bytes)
  if (!(await closed) || !frame) return null
  return spans.map(([a, b]) => [a / 50, b / 50])
}

export async function analyzeVoices(sources, scope) {
  const results = {}
  for (const src of new Set(sources)) {
    if (
      typeof src !== 'string' ||
      !/\.(?:mp3|m4a|wav|ogg|mp4|mov|webm)$/i.test(src)
    )
      throw Error('Expected a voice recording')
    const file = assetPath(src, scope)
    // A decoder failure falls back to ducking the whole clip.
    results[src] = await scan(file).catch(() => null)
  }
  return results
}
