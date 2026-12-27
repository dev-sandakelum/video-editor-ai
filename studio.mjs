import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { migrate, validate, assets, matchSpeech } from './studio/project.mjs'
import { importAsset, probe, transcribe } from './studio/audio.mjs'
import { voiceClips } from './model.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))
process.chdir(root)
const [command = 'help', ...args] = process.argv.slice(2)
const options = {},
  params = []
for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (['--out', '--at'].includes(arg)) options[arg] = args[++i]
  else if (['--draft', '--no-voice'].includes(arg)) options[arg] = true
  else if (arg.startsWith('--')) throw Error('Unknown option ' + arg)
  else params.push(arg)
}
const [input, other] = params
const noVoice = !!options['--no-voice']
const read = (file) =>
  JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
const save = (file, data) =>
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' })
const print = (value) => console.log(JSON.stringify(value, null, 2))
const help = `Nova • headless production (from project root)
node studio.mjs new projects/film.mjs
node studio.mjs inspect project.json
node studio.mjs import media.mp4
node studio.mjs transcribe media.mp4
node studio.mjs check examples/showcase.mjs
node studio.mjs build SOURCE [--out FOLDER]
node studio.mjs still SOURCE --at SECONDS [--draft] [--out FOLDER]
node studio.mjs render SOURCE [--draft] [--out FOLDER]
node studio.mjs verify FILE.mp4 [PROJECT.json]
node studio.mjs pack SOURCE [--out FOLDER]
node studio.mjs upgrade SOURCE [--out FOLDER]
SOURCE is JSON or a trusted .mjs exporting a project. Use --no-voice only for intentional non-narrated edits. Output directories must be new. Build/upgrade/pack/still allow silent intermediate projects.`
async function load(file) {
  if (!file) throw Error('Missing source. See node studio.mjs help')
  const raw = file.endsWith('.mjs')
    ? (await import(pathToFileURL(path.resolve(file)).href)).default
    : read(file)
  const data = await (typeof raw === 'function' ? raw() : raw)
  return migrate(data.project ?? data)
}
function output() {
  const slug = path
    .basename(input, path.extname(input))
    .replace(/[^a-z0-9_-]/gi, '-')
  const dir = options['--out'] || path.join('out', slug + '-' + Date.now())
  fs.mkdirSync(path.dirname(dir), { recursive: true })
  fs.mkdirSync(dir)
  console.log('Output: ' + path.resolve(dir))
  return dir
}
function verify(file, p) {
  const info = probe(file)
  const video = info.streams.find((s) => s.codec_type === 'video'),
    audio = info.streams.find((s) => s.codec_type === 'audio')
  if (!video) throw Error('No video stream')
  if (p && Math.abs(+video.duration - p.seconds) > 0.1)
    throw Error('Incorrect video duration')
  const report = { file, video, audio, bytes: +info.format.size }
  if (!noVoice) {
    if (!audio) throw Error('Missing audio')
    const words = transcribe(file)
    if (!words.length) throw Error('No speech detected by Whisper')
    report.transcript = words.map((w) => w.word.trim()).join(' ')
    report.lines = (p ? voiceClips(p) : []).map((l) => {
      const heard = words
        .filter(
          (w) =>
            w.end >= l.start - 0.12 && w.start <= l.start + l.duration + 0.12,
        )
        .map((w) => w.word.trim())
        .join(' ')
      return {
        at: l.start,
        expected: l.transcript,
        heard,
        score: l.transcript ? matchSpeech(l.transcript, heard) : undefined,
      }
    })
    report.passed = report.lines.every(
      (l) => l.heard && (l.score == null || l.score >= 0.54),
    )
  }
  return report
}
async function main() {
  if (command === 'help') return console.log(help)
  if (!input) throw Error(help)
  if (command === 'new') {
    if (!input.endsWith('.mjs')) throw Error('Choose a .mjs script')
    const dest = path.resolve(input)
    const rel = path
      .relative(path.dirname(dest), path.join(root, 'studio/api.mjs'))
      .split(path.sep)
      .join('/')
    if (!dest.startsWith(path.resolve(root) + path.sep))
      throw Error('Create the script within this studio')
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(
      dest,
      fs
        .readFileSync('examples/start.mjs', 'utf8')
        .replace('../studio/api.mjs', rel.startsWith('.') ? rel : './' + rel),
      { flag: 'wx' },
    )
    return console.log(dest)
  }
  if (command === 'import') return print({ src: importAsset(input) })
  if (command === 'transcribe') return print(transcribe(input))
  if (command === 'verify') {
    const p = other ? await load(other) : null
    if (p) validate(p, { noVoice })
    const report = verify(input, p)
    print(report)
    if (report.passed === false)
      throw Error('Speech check failed. Review the transcript before delivery.')
    return
  }
  if (
    ![
      'inspect',
      'build',
      'render',
      'still',
      'pack',
      'upgrade',
      'check',
    ].includes(command)
  )
    throw Error(help)
  const project = await load(input)
  if (command === 'inspect')
    return print({
      name: project.name,
      seconds: project.seconds,
      schema: project.schemaVersion,
      assets: assets(project),
      layers: project.layers.map(
        ({ id, type, start, duration, text, src, bus, hidden }) => ({
          id,
          type,
          start,
          duration,
          text,
          src,
          bus,
          hidden,
        }),
      ),
    })
  print(
    validate(project, {
      noVoice: noVoice || !['render', 'check'].includes(command),
    }),
  )
  if (command === 'check') return
  const dir = output()
  const target = (file) => path.join(dir, file)
  save(target('project.json'), project)
  if (command === 'pack') {
    fs.mkdirSync(target('public'))
    for (const name of assets(project))
      fs.copyFileSync('public/' + name, target('public/' + name))
    return
  }
  if (['upgrade', 'build'].includes(command)) return
  const props = target('props.json')
  save(props, { project })
  const still = command === 'still',
    movie = target(still ? 'frame.png' : 'film.mp4')
  const frame = Math.round(Number(options['--at'] ?? 0) * 30)
  if (
    still &&
    (!Number.isInteger(frame) ||
      frame < 0 ||
      frame >= Math.round(project.seconds * 30))
  )
    throw Error('Frame outside timeline')
  const chrome =
    process.env.NOVA_BROWSER || process.env.HYPERFRAMES_BROWSER_PATH
  const flags = [
    still ? 'still' : 'render',
    'render.jsx',
    'Editor',
    movie,
    '--props=' + props,
    '--browser-executable=' + chrome,
    '--log=error',
  ]
  if (options['--draft']) flags.push('--scale=0.5')
  if (still) flags.push('--frame=' + frame)
  else flags.push('--concurrency=3', '--crf=16')
  execFileSync(
    process.execPath,
    ['node_modules/@remotion/cli/remotion-cli.js', ...flags],
    { stdio: 'inherit', windowsHide: true },
  )
  if (still) return console.log(movie)
  const report = verify(movie, project)
  save(target('report.json'), report)
  print(report)
  if (report.passed === false)
    throw Error('Speech check failed, review report.json.')
}
main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
