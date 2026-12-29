import { fonts } from './fonts.js'
import {inFolder} from './project.js'
const fontPaths = new Set(Object.values(fonts).map((f) => '/fonts/' + f.file))
import { flowArt } from './flow-ending.js'
import { analyzeVoices } from './voice-activity.js'
import { voiceSources } from './model.js'
import {
  audioMode,
  setAudioMode,
  requireSpeechGeneration,
} from './audio-mode.js'
import { assetKind, validScope, belongsTo } from './asset-refs.js'
import { assetPath, listAssets, privateFolder } from './asset-store.js'
import { shareAsset, renderAssets, snapshot } from './asset-library.js'
import { blank } from './model.js'
import http from 'node:http'
import fs from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { spawn } from 'node:child_process'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { build } from 'esbuild'
import { randomUUID } from 'node:crypto'
import './paths.js'

const bundle = await build({
  entryPoints: ['studio/ui/editor.jsx'],
  bundle: true,
  write: false,
  define: {
    __NOVA_FLOW_ART__: JSON.stringify(flowArt),
    'process.env.NODE_ENV': '"production"',
  },
})
const port = Number(process.env.NOVA_PORT || 4173)
const host = '127.0.0.1:' + port
fs.mkdirSync('projects', { recursive: true })
let job = {}
http
  .createServer(async (req, res) => {
    try {
      const url = req.url.split('?')[0]
      if (
        req.headers.host !== host ||
        (req.method === 'POST' && req.headers.origin !== 'http://' + host)
      ) {
        res.writeHead(403)
        return res.end()
      }
      if (url === '/') {
        res.setHeader('Content-Type', 'text/html')
        return res.end(
          '<!doctype html><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>Nova • Film editor</title><link rel=stylesheet href=/editor.css><div id=root></div><script src=/app.js></script>',
        )
      }
      if (url === '/app.js') {
        res.setHeader('Content-Type', 'text/javascript')
        return res.end(bundle.outputFiles[0].contents)
      }
      if (url === '/status')
        return res.end(JSON.stringify({ ...job, audioMode: audioMode() }))
      if (
        (url.startsWith('/projects') ||
          url.startsWith('/private/') ||
          url === '/assets') &&
        req.headers['sec-fetch-site'] === 'cross-site'
      ) {
        res.writeHead(403)
        return res.end()
      }
      const scope = req.headers['x-nova-project']
      if (scope != null && !validScope(scope))
        throw Error('Invalid project scope')
      if (url === '/assets') return res.end(JSON.stringify(listAssets(scope)))
      if (url === '/projects')
        return res.end(
          JSON.stringify(
            fs
              .readdirSync('projects', { withFileTypes: true })
              .filter(
                (d) =>
                  d.isDirectory() &&
                  validScope(d.name) &&
                  fs.existsSync('projects/' + d.name + '/project.json'),
              )
              .map((d) => d.name),
          ),
        )
      if (url === '/project.json') {
        const id = new URL(req.url, 'http://' + host).searchParams.get('id')
        if (!id) return res.end(JSON.stringify(blank))
        if (!validScope(id)) throw Error('Invalid project')
        const data = JSON.parse(
          fs.readFileSync('projects/' + id + '/project.json', 'utf8'),
        )
        return res.end(JSON.stringify(inFolder(data,id)))
      }
      if (req.method === 'POST') {
        if (
          /^\/upload\.(mp4|webm|mov|wav|mp3|m4a|ogg|png|jpg|jpeg|webp|gif|svg)$/.test(
            url,
          )
        ) {
          if (!scope) throw Error('Choose a project')
          const bus = req.headers['x-nova-bus']
          const prefix =
            bus === 'Voice'
              ? 'voice'
              : bus === 'Bed'
                ? 'bed'
                : bus === 'Effects'
                  ? 'fx'
                  : 'asset'
          const label = req.headers['x-nova-name'] || ''
          const stem = /^[a-zA-Z0-9_-]{1,44}$/.test(label) ? label + '-' : ''
          const name =
            privateFolder(scope) +
            '/' +
            prefix +
            '-' +
            stem +
            randomUUID() +
            url.slice(7)
          await pipeline(req, fs.createWriteStream(name, { flags: 'wx' }))
          return res.end(name)
        }
        let data = ''
        req.setEncoding('utf8')
        for await (const chunk of req) {
          data += chunk
          if (data.length > 5000000) throw Error('Project too large')
        }
        const project = JSON.parse(data)
        if (url === '/audio-mode') return res.end(setAudioMode(project.mode))
        if (url === '/voice-activity') {
          if (!scope || !Array.isArray(project.sources))
            throw Error('Invalid voice sources')
          return res.end(
            JSON.stringify(await analyzeVoices(project.sources, scope)),
          )
        }
        if (url === '/speak') requireSpeechGeneration()
        if (url === '/share') {
          if (!scope || project.data?.assetScope !== scope)
            throw Error('Select a project layer')
          return res.end(shareAsset(project.data, project.id))
        }
        if (url === '/motion') {
          if (!scope) throw Error('Choose a project')
          const name = privateFolder(scope) + '/asset-' + randomUUID() + '.mp4'
          const child = spawn(
            process.execPath,
            [
              'node_modules/hyperframes/bin/hyperframes.mjs',
              'render',
              'studio/motion/hyperframes',
              '-o',
              name,
              '--fps',
              '30',
              '--workers',
              '2',
            ],
            { windowsHide: true },
          )
          const log = fs.createWriteStream(
            'projects/' + scope + '/hyperframes.log',
          )
          child.stdout.pipe(log, { end: false })
          child.stderr.pipe(log, { end: false })
          const code = await new Promise((resolve) =>
            child.on('close', resolve),
          )
          log.end()
          if (code) throw Error('See the project hyperframes.log')
          return res.end(name)
        }
        if (['speak', 'whisper', 'cut'].includes(url.slice(1))) {
          const action = url.slice(1)
          if (!scope) throw Error('Choose a project')
          if (action !== 'speak' && !assetKind(project.src, scope))
            throw Error('Invalid media')
          const source =
            action === 'speak' ? null : assetPath(project.src, scope)
          const name =
            privateFolder(scope) +
            '/' +
            (action === 'speak' ? 'voice-' : 'asset-') +
            randomUUID() +
            (action === 'cut' ? '.mp4' : '.mp3')
          const bin =
            action === 'cut'
              ? 'studio/system/cache/tools/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
              : 'python'
          const args =
            action === 'cut'
              ? [
                  '-nostdin',
                  '-v',
                  'error',
                  '-ss',
                  String(+project.offset),
                  '-i',
                  source,
                  '-t',
                  String(+project.duration),
                  '-map',
                  '0:v:0',
                  '-map',
                  '0:a:0?',
                  '-c:v',
                  'libx264',
                  '-c:a',
                  'aac',
                  name,
                ]
              : ['studio/system/speech.py', action, name]
          const result = await new Promise((resolve, reject) => {
            const child = spawn(bin, args, { windowsHide: true })
            let out = '',
              err = ''
            child.stdout.on('data', (d) => (out += d))
            child.stderr.on('data', (d) => (err += d))
            child.on('error', reject)
            child.stdin.on('error', () => {})
            child.stdin.end(
              action === 'whisper'
                ? JSON.stringify({ ...project, file: source })
                : data,
            )
            child.on('close', (code) =>
              code
                ? reject(Error((err || out).trim().slice(-120)))
                : resolve(out),
            )
          })
          return res.end(action === 'whisper' ? result : name)
        }
        if (
          !Array.isArray(project.layers) ||
          !(project.seconds >= 1) ||
          (project.assetScope != null && !validScope(project.assetScope)) ||
          project.layers.some((l) => !belongsTo(l, project.assetScope))
        )
          throw Error('Invalid project')
        if (!scope || scope !== project.assetScope)
          throw Error('Project folder mismatch')
        if (url === '/save' || url === '/zip') {
          const root = snapshot(project)
          fs.mkdirSync(root + '/temp', { recursive: true })
          if (fs.existsSync(root + '/project.json'))
            fs.copyFileSync(
              root + '/project.json',
              root + '/temp/previous.json',
            )
          fs.writeFileSync(
            root + '/project.json',
            JSON.stringify(project, null, 2),
          )
          if (url === '/zip') {
            const { stdout } = await promisify(execFile)(
              'python',
              ['studio/system/archive.py', scope],
              { windowsHide: true },
            )
            return res.end('/' + stdout.trim())
          }
          return res.end('Saved in ' + root)
        }
        if (url === '/render' && !job.busy) {
          const root = snapshot(project)
          fs.mkdirSync(root + '/exports', { recursive: true })
          const base = root + '/exports/film-' + Date.now()
          job = { busy: true }
          let stage
          try {
            const voiceActivity = await analyzeVoices(
              voiceSources(project),
              project.assetScope,
            )
            fs.writeFileSync(
              base + '.json',
              JSON.stringify({ project, voiceActivity }),
            )
            stage = renderAssets(project)
          } catch (error) {
            job = {}
            throw error
          }
          const proc = spawn(
            process.execPath,
            [
              'node_modules/@remotion/cli/remotion-cli.js',
              'render',
              'studio/system/render.jsx',
              'Editor',
              base + '.mp4',
              '--props=' + base + '.json',
              '--browser-executable=C:/Program Files/Google/Chrome/Application/chrome.exe',
              '--concurrency=3',
              '--crf=16',
              ...stage.flags,
            ],
            { windowsHide: true },
          )
          proc.once('close', () => stage.dispose())
          proc.stdout.on(
            'data',
            (d) =>
              (job.progress = String(d).trim().split('\n').at(-1).slice(0, 65)),
          )
          proc.stderr.on('data', (d) => fs.appendFileSync(base + '.log', d))
          proc.on(
            'close',
            (code) =>
              (job = code
                ? { error: 'Export failed · ' + base + '.log' }
                : { file: '/' + base + '.mp4' }),
          )
          return res.end('Rendering')
        }
        throw Error('Busy or unknown request')
      }
      const owner = new URL(req.url, 'http://' + host).searchParams.get('scope')
      const mediaScope = validScope(owner)
        ? owner
        : /^\/(projects|private)\//.test(url)
          ? url.split('/')[2]
          : undefined
      const file = fontPaths.has(url)
        ? validScope(owner) &&
          fs.existsSync('projects/' + owner + '/assets' + url)
          ? 'projects/' + owner + '/assets' + url
          : 'assets' + url
        : url === '/editor.css'
          ? 'studio/ui/editor.css'
          : /^\/projects\/[a-z0-9_-]+\/exports\/(?:film-\d+\.mp4|project-\d+\.zip)$/.test(
                url,
              )
            ? url.slice(1)
            : assetKind(url.slice(1), mediaScope)
              ? assetPath(url.slice(1), mediaScope)
              : ''
      if (!file || !fs.existsSync(file)) {
        res.writeHead(404)
        return res.end()
      }
      const size = fs.statSync(file).size
      const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
      const start = range ? +range[1] : 0,
        end = range && range[2] ? Math.min(size - 1, +range[2]) : size - 1
      if (range)
        res.setHeader(
          'Content-Range',
          'bytes ' + start + '-' + end + '/' + size,
        )
      const ext = file.split('.').pop().toLowerCase()
      if (ext === 'svg') {
        res.setHeader(
          'Content-Security-Policy',
          "sandbox; default-src 'none'; style-src 'unsafe-inline'",
        )
        res.setHeader('X-Content-Type-Options', 'nosniff')
      }
      res.writeHead(range ? 206 : 200, {
        'Cache-Control': 'no-store',
        'Content-Type':
          {
            ttf: 'font/ttf',
            zip: 'application/zip',
            css: 'text/css',
            svg: 'image/svg+xml',
            mp4: 'video/mp4',
            webm: 'video/webm',
            wav: 'audio/wav',
            mp3: 'audio/mpeg',
            m4a: 'audio/mp4',
            jpg: 'image/jpeg',
            jpeg: 'image/jpeg',
            webp: 'image/webp',
            gif: 'image/gif',
            ogg: 'audio/ogg',
            mov: 'video/quicktime',
            png: 'image/png',
          }[ext] || 'application/octet-stream',
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
      })
      fs.createReadStream(file, { start, end }).pipe(res)
    } catch (e) {
      res.writeHead(e.code === 'ENOENT' ? 404 : 400)
      res.end(e.message)
    }
  })
  .listen(port, '127.0.0.1', () => console.log('http://' + host))
