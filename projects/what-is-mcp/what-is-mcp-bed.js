// Generates a gentle, original, seamless 32-second ambient synth bed (stereo 44.1 kHz 16-bit WAV)
// Stored privately in projects/what-is-mcp/assets/mcp-ambient-bed.wav for Bed bus with automatic ducking.
import fs from 'node:fs'
import path from 'node:path'

const outDir = path.resolve('projects/what-is-mcp/assets')
fs.mkdirSync(outDir, { recursive: true })
const outFile = path.join(outDir, 'mcp-ambient-bed.wav')

const sr = 44100
const seconds = 32
const total = sr * seconds
const buf = Buffer.alloc(44 + total * 4)

// WAV header
buf.write('RIFF', 0)
buf.writeUInt32LE(36 + total * 4, 4)
buf.write('WAVE', 8)
buf.write('fmt ', 12)
buf.writeUInt32LE(16, 16)
buf.writeUInt16LE(1, 20)
buf.writeUInt16LE(2, 22)
buf.writeUInt32LE(sr, 24)
buf.writeUInt32LE(sr * 4, 28)
buf.writeUInt16LE(4, 32)
buf.writeUInt16LE(16, 34)
buf.write('data', 36)
buf.writeUInt32LE(total * 4, 40)

// Warm uplifting tech-explainer progression (4 chords × 8s = 32s seamless loop)
const chords = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [146.83, 174.61, 220.0, 261.63], // Dm7
  [130.81, 196.0, 246.94, 329.63], // Cmaj7
]
const arp = [
  [349.23, 440.0, 523.25, 659.25],
  [329.63, 392.0, 493.88, 587.33],
  [293.66, 349.23, 440.0, 523.25],
  [261.63, 392.0, 493.88, 659.25],
]

let lpL = 0, lpR = 0
for (let i = 0; i < total; i++) {
  const t = i / sr
  const cIdx = Math.floor(t / 8) % 4
  const local = t % 8
  // Smooth crossfade envelope across chord boundaries
  const fade = Math.min(1, local / 0.65, (8 - local) / 0.65)
  const breath = 0.78 + 0.22 * Math.sin(2 * Math.PI * (t / 8))

  let l = 0, r = 0
  const ch = chords[cIdx]
  for (let k = 0; k < ch.length; k++) {
    const f = ch[k]
    const detune = (k - 1.5) * 0.28
    const wL = Math.sin(2 * Math.PI * (f - detune) * t) + 0.22 * Math.sin(2 * Math.PI * (f * 2 - detune) * t)
    const wR = Math.sin(2 * Math.PI * (f + detune) * t) + 0.22 * Math.sin(2 * Math.PI * (f * 2 + detune) * t)
    const gain = (k === 0 ? 0.22 : 0.14) * fade * breath
    l += wL * gain
    r += wR * gain
  }

  // Gentle soft pulse arpeggio (1 note per 1.0s)
  const step = Math.floor(t * 1) % 4
  const sLocal = (t * 1) % 1
  const pluck = Math.exp(-sLocal * 4.2) * (1 - Math.exp(-sLocal * 45))
  const af = arp[cIdx][step]
  const pan = step % 2 === 0 ? 0.35 : 0.65
  const aSig = Math.sin(2 * Math.PI * af * t) * pluck * 0.08
  l += aSig * (1 - pan * 0.5)
  r += aSig * (0.5 + pan * 0.5)

  // Very subtle warm low-pass filter
  lpL += 0.085 * (l - lpL)
  lpR += 0.085 * (r - lpR)

  // Soft loop seam safety
  const loopEnv = Math.min(1, t / 0.25, (seconds - t) / 0.25)
  const sL = Math.max(-1, Math.min(1, lpL * 0.62 * loopEnv))
  const sR = Math.max(-1, Math.min(1, lpR * 0.62 * loopEnv))
  buf.writeInt16LE(Math.round(sL * 32767), 44 + i * 4)
  buf.writeInt16LE(Math.round(sR * 32767), 44 + i * 4 + 2)
}

fs.writeFileSync(outFile, buf)
console.log('wrote', path.relative(process.cwd(), outFile), `${seconds}s`, `${(buf.length / 1024 / 1024).toFixed(2)} MB`)
