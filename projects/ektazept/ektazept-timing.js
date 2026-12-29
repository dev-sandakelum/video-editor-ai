// Align approved copy with the local recording. Preserve spelling across ASR errors.
import fs from 'node:fs'
import { transcribe, probe, round } from '../../studio/system/api.js'
const root = 'projects/ektazept/assets/'
const script = JSON.parse(fs.readFileSync(root + 'script.json', 'utf8'))
const cuts = [
  [3, 3, 2],
  [2, 2, 4],
  [2, 3, 4],
  [3, 4, 3, 4, 3],
  [3, 2, 3, 3, 3, 2],
  [3, 2, 3],
  [3, 3, 3],
  [2, 2, 3, 3],
  [1, 3, 3],
]
const syll = (s) => Math.max(2, s.replace(/[^a-z]/gi, '').length) ** 0.68
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const format = (t) =>
  new Date(t * 1000).toISOString().slice(11, 23).replace('.', ',')
let sub = []
let refs = []
const rows = script.map(([start, slot, text], i) => {
  const path = root + 'narration-' + i + '.wav'
  const duration = +probe(path).format.duration
  const tokens = text.split(' ')
  const hyp = transcribe(path)
  refs.push(hyp)
  const timing = Array(tokens.length + 1).fill(null)
  let cursor = 0
  for (let j = 0; j < tokens.length; j++) {
    const k = hyp.findIndex(
      (w, k) => k >= cursor && norm(w.word) === norm(tokens[j]),
    )
    if (k < 0) continue
    if (
      hyp[k].start > duration - 0.02 ||
      hyp[k].start / duration > j / tokens.length + 0.32
    )
      continue
    timing[j] = hyp[k].start
    cursor = k + 1
  }
  timing[0] = 0
  timing[tokens.length] = duration
  for (let j = 1; j < tokens.length; j++) {
    if (timing[j] === null) {
      const k = timing.findIndex((x, n) => n > j && x !== null)
      timing[j] =
        timing[j - 1] +
        ((timing[k] - timing[j - 1]) * syll(tokens[j - 1])) /
          tokens.slice(j - 1, k).reduce((s, t) => s + syll(t), 0)
    }
  }
  let pos = 0
  const out = []
  for (let n of [...cuts[i], 6]) {
    if (pos >= tokens.length) break
    const end = Math.min(pos + n, tokens.length)
    const a = round(start + timing[pos]),
      b = round(start + timing[end] + (end === tokens.length ? 0.09 : 0))
    if (b <= a) throw Error('Check timing ' + i + ' ' + pos)
    const words = tokens.slice(pos, end).join(' ')
    const times = timing
      .slice(pos, end)
      .map((t) => Math.max(0, Math.min(b - a - 0.01, round(start + t) - a)))
    sub.push(`${sub.length + 1}\n${format(a)} --> ${format(b)}\n${words}\n`)
    out.push({ a, b, words, times })
    pos = end
  }
  console.log(
    i,
    duration,
    hyp.map((w) => w.word).join(' '),
    out.map((row) => row.words).join(' / '),
  )
  return out
})
fs.writeFileSync(root + 'friday.srt', sub.join('\n'))
fs.writeFileSync(root + 'timing.json', JSON.stringify(rows, null, 2))
fs.writeFileSync(root + 'word-check.json', JSON.stringify(refs, null, 2))
