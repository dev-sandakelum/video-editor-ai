import {
  projectId,
  withProject,
  privateFolder,
  listAssets,
} from './studio/system/asset-store.js'
import {
  shareAsset,
  snapshot,
  copyAssets,
  renderAssets,
} from './studio/system/asset-library.js'
import { audioMode, setAudioMode } from './studio/system/audio-mode.js'
import fs from 'node:fs'
import { inFolder } from './studio/system/project.js'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import {
  migrate,
  validate,
  assets,
  matchSpeech,
} from './studio/system/project.js'
import { importAsset, probe, transcribe } from './studio/system/audio.js'
import { analyzeVoices } from './studio/system/voice-activity.js'
import { withBackgroundMusic } from './studio/system/edit.js'
import { voiceClips, voiceSources } from './studio/system/model.js'
import { exportVectors } from './studio/system/svg-export.js'

const root = fileURLToPath(new URL('.', import.meta.url))
process.chdir(root)
const [command = 'help', ...args] = process.argv.slice(2)
const options = {},
  params = []
for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (['--out', '--at', '--project', '--bus', '--max', '--id'].includes(arg)) {
    if (!args[i + 1] || args[i + 1].startsWith('--'))
      throw Error('Missing value for ' + arg)
    options[arg] = args[++i]
  } else if (['--draft', '--no-voice'].includes(arg)) options[arg] = true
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
node studio.js audio-mode [external|auto]
node studio.js new film
node studio.js zip projects/film/project.json
node studio.js inspect projects/film/project.json
node studio.js library [project-id]
node studio.js import media.mp4 --project film [--bus Voice|Effects|Media|Bed]
node studio.js share frozen-project.json LAYER_ID
node studio.js music SOURCE FILE [--max 0.30] [--id BED_ID] [--out FOLDER]
node studio.js transcribe media.mp4
node studio.js check demo:motion --no-voice
Built-in previews: demo:agents, demo:social, demo:interface, demo:motion, demo:product, demo:dashboard, demo:effects, demo:svg, demo:parts, demo:outro
node studio.js build SOURCE [--out FOLDER]
node studio.js still SOURCE --at SECONDS [--draft] [--out FOLDER]
node studio.js render SOURCE [--draft] [--out FOLDER]
node studio.js verify FILE.mp4 [PROJECT.json]
node studio.js pack SOURCE [--out FOLDER]
node studio.js svg SOURCE [--out FOLDER]
node studio.js upgrade SOURCE [--out FOLDER]
SOURCE is a preview, JSON or a trusted .js exporting a project. Use --no-voice only for intentional non-narrated edits. Output directories must be new. Build/upgrade/pack/still allow silent intermediate projects.`
async function load(file) {
  if (!file) throw Error('Missing source. See node studio.js help')
  if (file.startsWith('demo:')) {
    const api = await import('./studio/system/api.js')
    const demo = new Map([
      ['demo:agents', api.agentReel],
      ['demo:social', api.socialReel],
      ['demo:interface', api.interfaceReel],
      ['demo:motion', api.showcase],
      ['demo:product', api.productShowcase],
      ['demo:dashboard', api.demoDashboard],
      ['demo:effects', api.motionReel],
      ['demo:svg', api.vectorShowcase],
      ['demo:parts', api.atomReel],
      ['demo:outro', () => api.withFlowEnding({ ...api.blank, seconds: 0.4 })],
    ]).get(file)
    if (!demo) throw Error('Unknown preview ' + file)
    return { ...migrate(demo()), assetScope: 'demo-' + file.slice(5) }
  }
  if (!/\.m?js$/.test(file)) {
    const data = read(file)
    if (path.relative('.', file).split(path.sep)[0] === 'projects')
      return inFolder(data.project ?? data, projectId(file))
    const p = migrate(data.project ?? data)
    p.assetScope ??= projectId(file)
    return p
  }
  const scope = projectId(file)
  return withProject(scope, async () => {
    const raw = (await import(pathToFileURL(path.resolve(file)).href)).default
    const data = await (typeof raw === 'function' ? raw() : raw)
    const p = migrate(data.project ?? data)
    p.assetScope ??= scope
    privateFolder(p.assetScope)
    return p
  })
}
function output(project) {
  const base = snapshot(project)
  if (options['--out'] && !/^[a-zA-Z0-9][\w.-]*$/.test(options['--out']))
    throw Error('Use a unique output name without directory separators')
  const dir = path.join(
    base,
    command === 'still' || options['--draft'] ? 'temp' : 'exports',
    options['--out']
      ? path.basename(options['--out'])
      : command + '-' + Date.now(),
  )
  if (!path.resolve(dir).startsWith(path.resolve(base) + path.sep))
    throw Error('Invalid output folder')
  if (!fs.existsSync(base + '/project.json'))
    save(base + '/project.json', project)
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
  if (command === 'audio-mode')
    return console.log(input ? setAudioMode(input) : audioMode())
  if (command === 'library') return print(listAssets(input))
  if (!input) throw Error(help)
  if (command === 'zip') {
    const id = projectId(input)
    if (path.resolve(input) !== path.resolve('projects', id, 'project.json'))
      throw Error('Choose projects/<id>/project.json')
    const project = await load(input)
    if (project.assetScope !== id)
      throw Error('Project folder does not match scope')
    snapshot(project)
    execFileSync('python', ['studio/system/archive.py', id], {
      stdio: 'inherit',
    })
    return
  }
  if (command === 'share') {
    if (!input.endsWith('.json') || !other)
      throw Error('Use a frozen project JSON and a reviewed layer ID')
    return print({ src: shareAsset(await load(input), other) })
  }
  if (command === 'new') {
    const id = input
      .replace(/^projects\//, '')
      .replace(/\/main\.js$|\.m?js$/, '')
    if (!/^[a-z0-9][a-z0-9_-]{0,79}$/.test(id))
      throw Error('Use a lowercase project ID')
    privateFolder(id)
    const dest = path.resolve('projects', id, 'main.js')
    const rel = path
      .relative(path.dirname(dest), path.join(root, 'studio/system/api.js'))
      .split(path.sep)
      .join('/')
    if (!dest.startsWith(path.resolve(root) + path.sep))
      throw Error('Create the script within this studio')
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(
      dest,
      fs
        .readFileSync('studio/system/start.template', 'utf8')
        .replace('./api.js', rel.startsWith('.') ? rel : './' + rel),
      { flag: 'wx' },
    )
    privateFolder(projectId(dest))
    return console.log(dest)
  }
  if (command === 'import') {
    const scope = options['--project'] || 'local',
      bus = options['--bus'] || 'Media'
    if (!['Media', 'Voice', 'Effects', 'Bed'].includes(bus))
      throw Error('Invalid bus')
    return print({ assetScope: scope, src: importAsset(input, { scope, bus }) })
  }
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
      'music',
      'inspect',
      'build',
      'render',
      'still',
      'pack',
      'svg',
      'upgrade',
      'check',
    ].includes(command)
  )
    throw Error(help)
  let project = await load(input)
  if (command === 'music') {
    if (!other) throw Error('Specify a music file and valid option values')
    project = withBackgroundMusic(project, other, {
      max:
        options['--max'] === undefined ? undefined : Number(options['--max']),
      id: options['--id'],
      scope: options['--project'] ?? projectId(input),
    })
  }
  if (command === 'inspect')
    return print({
      name: project.name,
      seconds: project.seconds,
      schema: project.schemaVersion,
      assetScope: project.assetScope,
      mix: project.mix,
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
  const dir = output(project)
  const target = (file) => path.join(dir, file)
  save(target('project.json'), project)
  if (command === 'pack' || command === 'svg') {
    if (command === 'svg') print({ vectors: exportVectors(project, dir) })
    copyAssets(project, dir)
    return
  }
  if (['upgrade', 'build', 'music'].includes(command)) return
  const props = target('props.json')
  const voiceActivity =
    command === 'render'
      ? await analyzeVoices(voiceSources(project), project.assetScope)
      : {}
  save(props, { project, voiceActivity })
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
    'studio/system/render.jsx',
    'Editor',
    movie,
    '--props=' + props,
    '--browser-executable=' + chrome,
    '--log=error',
  ]
  if (options['--draft']) flags.push('--scale=0.5')
  if (still) flags.push('--frame=' + frame)
  else flags.push('--concurrency=3', '--crf=16')
  const stage = renderAssets(project)
  flags.push(...stage.flags)
  try {
    execFileSync(
      process.execPath,
      ['node_modules/@remotion/cli/remotion-cli.js', ...flags],
      { stdio: 'inherit', windowsHide: true },
    )
  } finally {
    stage.dispose()
  }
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
