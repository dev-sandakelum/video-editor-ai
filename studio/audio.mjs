import { execFileSync } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import '../paths.mjs'
import { layer, round } from '../model.mjs'

export function run(bin, args, input) {
  return execFileSync(bin, args, {
    encoding: 'utf8',
    input: JSON.stringify(input || {}),
    windowsHide: true,
    timeout: 600000,
    maxBuffer: 64 * 1024 * 1024,
  })
}
export function probe(file) {
  return JSON.parse(
    run(process.env.HYPERFRAMES_FFPROBE_PATH, [
      '-v',
      'error',
      '-show_entries',
      'format=duration,size:stream=codec_type,codec_name,width,height,avg_frame_rate,duration',
      '-of',
      'json',
      path.resolve(file),
    ]),
  )
}
export function transcribe(file) {
  return JSON.parse(run('python', ['speech.py', 'verify', path.resolve(file)]))
}
function hash(value) {
  return createHash('sha256').update(value).digest('hex').slice(0, 20)
}
export function importAsset(file) {
  const ext = path.extname(file).toLowerCase()
  if (!/^\.(mp4|webm|mov|wav|mp3|m4a|ogg|png|jpg|jpeg|webp|gif)$/.test(ext))
    throw Error('Unsupported media extension')
  const name = 'asset-' + hash(fs.readFileSync(file)) + ext
  if (!fs.existsSync('public/' + name))
    fs.copyFileSync(file, 'public/' + name, fs.constants.COPYFILE_EXCL)
  return name
}
export function captions(
  words,
  { start = 0, group = 3, style = {}, until = Infinity } = {},
) {
  if (!Number.isInteger(group) || group < 1 || group > 6)
    throw Error('Caption group must be 1–6')
  const clips = []
  for (let i = 0; i < words.length;) {
    let j = i + 1
    while (
      j < words.length &&
      j - i < group &&
      words[j].start - words[j - 1].end < 0.45 &&
      !/[.!?]$/.test(words[j - 1].word)
    )
      j++
    const part = words.slice(i, j),
      at = round(start + part[0].start)
    const end = Math.min(
      until,
      start + (words[j]?.start ?? part.at(-1).end + 0.16),
      start + part.at(-1).end + 0.3,
    )
    const text = part.map((w) => w.word.trim()).join(' ')
    if (at < until)
      clips.push(
        layer('Caption', at, {
          size: Math.min(66, Math.floor(1480 / Math.max(1, text.length))),
          ...style,
          group,
          text,
          duration: Math.max(1 / 30, round(end - at)),
          times: part.map((w) =>
            Math.max(0, +(w.start + start - at).toFixed(3)),
          ),
        }),
      )
    i = j
  }
  return clips
}
export async function narrate({
  text,
  start = 0,
  slot,
  engine = 'windows',
  voice,
  rate = '+0%',
  group = 3,
  style = {},
  volume = 1,
  withCaptions = true,
}) {
  if (!text?.trim() || !['windows', 'edge'].includes(engine))
    throw Error('Provide text and engine windows or edge')
  const settings = { engine, text, voice, rate }
  const key = 'speech-' + hash(JSON.stringify(settings))
  const src = key + (engine === 'edge' ? '.mp3' : '.wav'),
    dest = path.resolve('public', src)
  const cache = path.resolve('.cache', 'nova', key + '.json')
  fs.mkdirSync(path.dirname(cache), { recursive: true })
  let words
  if (fs.existsSync(dest) && fs.existsSync(cache))
    words = JSON.parse(fs.readFileSync(cache, 'utf8'))
  else {
    const tmp = path.resolve('.cache', 'nova', randomUUID() + path.extname(src))
    try {
      if (engine === 'edge')
        words = JSON.parse(run('python', ['speech.py', 'edge', tmp], settings))
      else
        run(
          'powershell.exe',
          [
            '-NoProfile',
            '-ExecutionPolicy',
            'Bypass',
            '-File',
            'studio/windows.ps1',
            tmp,
          ],
          settings,
        )
      if (!words?.length) words = transcribe(tmp)
      if (!words.length || !Number(probe(tmp).format.duration))
        throw Error('No speech produced')
      if (!fs.existsSync(dest))
        fs.copyFileSync(tmp, dest, fs.constants.COPYFILE_EXCL)
      fs.writeFileSync(cache, JSON.stringify(words))
    } finally {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp)
    }
  }
  const tokens = text.trim().split(/\s+/)
  if (tokens.length === words.length)
    words = words.map((w, i) => ({ ...w, word: tokens[i] }))
  const duration = Number(probe(dest).format.duration)
  if (slot != null && words.at(-1).end > slot - 0.04)
    throw Error(
      'Voice needs ' +
        (words.at(-1).end + 0.05).toFixed(2) +
        's in a ' +
        slot +
        's slot: ' +
        text,
    )
  const length = Math.min(Math.ceil(duration * 30) / 30, slot ?? Infinity)
  const speech = layer('Audio', start, {
    src,
    text,
    bus: 'Voice',
    volume,
    duration: length,
    transcript: text,
    engine,
  })
  return [
    speech,
    ...(withCaptions
      ? captions(words, { start, group, style, until: start + length })
      : []),
  ]
}
