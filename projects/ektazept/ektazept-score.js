// Recut the private, original Sound recording to the edit at 112 bpm.
import fs from 'node:fs'
const root = 'projects/ektazept/assets/'
const track = fs.readFileSync(root + 'music-45s-a6de410fcef5.wav')
const sr = 48000,
  n = 45 * sr,
  pcm = Buffer.alloc(n * 4 + 44)
track.copy(pcm, 0, 0, 44)
const bar = 240 / 112
const segments = [
  [0, 0],
  [12.85, 12.85 - 4 * bar],
  [21.42142857, 21.42142857 - 8 * bar],
  [27.85, 27.85 - 9 * bar],
]
function sample(t, c) {
  const i = Math.round(t * sr)
  return i < 0 || i >= n ? 0 : track.readInt16LE(44 + i * 4 + c * 2)
}
for (let i = 0; i < n; i++) {
  const t = i / sr,
    j = segments.findLastIndex(([a]) => a <= t),
    [a, b] = segments[j]
  const mix = Math.min(1, (t - a) / 0.065)
  for (let c = 0; c < 2; c++) {
    const prior = j ? segments[j - 1] : [0, 0]
    const v =
      sample(t - a + b, c) * mix +
      (1 - mix) * sample(t - prior[0] + prior[1], c)
    pcm.writeInt16LE(
      Math.round(v * Math.min(1, (45 - t) / 1.1)),
      44 + i * 4 + c * 2,
    )
  }
}
fs.writeFileSync(root + 'bed-friday.wav', pcm)
