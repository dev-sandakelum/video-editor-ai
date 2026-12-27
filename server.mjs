import http from 'node:http'
import fs from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { spawn } from 'node:child_process'
import { build } from 'esbuild'
import { randomUUID } from 'node:crypto'
import './paths.mjs'

const bundle = await build({
  entryPoints: ['editor.jsx'],
  bundle: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
})
const host = '127.0.0.1:4173'
fs.mkdirSync('out', { recursive: true })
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
          '<!doctype html><meta charset=utf-8><title>Nova • Film editor</title><link rel=stylesheet href=/editor.css><div id=root></div><script src=/app.js></script>',
        )
      }
      if (url === '/app.js') {
        res.setHeader('Content-Type', 'text/javascript')
        return res.end(bundle.outputFiles[0].contents)
      }
      if (url === '/status') return res.end(JSON.stringify(job))
      if (url === '/assets')
        return res.end(
          JSON.stringify(
            fs
              .readdirSync('public')
              .filter((x) =>
                /^[\w-]+\.(mp4|webm|mov|wav|mp3|m4a|ogg|png|jpg|jpeg|webp|gif)$/i.test(
                  x,
                ),
              ),
          ),
        )
      if (req.method === 'POST') {
        if (
          /^\/upload\.(mp4|webm|mov|wav|mp3|m4a|ogg|png|jpg|jpeg|webp|gif)$/.test(
            url,
          )
        ) {
          const name = randomUUID() + url.slice(7)
          await pipeline(req, fs.createWriteStream('public/' + name))
          return res.end(name)
        }
        let data = ''
        req.setEncoding('utf8')
        for await (const chunk of req) {
          data += chunk
          if (data.length > 5000000) throw Error('Project too large')
        }
        const project = JSON.parse(data)
        if (url === '/motion') {
          const name = randomUUID() + '.mp4'
          const child = spawn(
            process.execPath,
            [
              'node_modules/hyperframes/bin/hyperframes.mjs',
              'render',
              'motion',
              '-o',
              'public/' + name,
              '--fps',
              '30',
              '--workers',
              '2',
            ],
            { windowsHide: true },
          )
          const log = fs.createWriteStream('out/hyperframes.log')
          child.stdout.pipe(log, { end: false })
          child.stderr.pipe(log, { end: false })
          const code = await new Promise((resolve) =>
            child.on('close', resolve),
          )
          log.end()
          if (code) throw Error('See out/hyperframes.log')
          return res.end(name)
        }
        if (['speak', 'whisper', 'cut'].includes(url.slice(1))) {
          const action = url.slice(1)
          if (action !== 'speak' && !/^[\w-]+\.[a-z0-9]+$/i.test(project.src))
            throw Error('Invalid media')
          const name = randomUUID() + (action === 'cut' ? '.mp4' : '.mp3')
          const bin =
            action === 'cut'
              ? '.cache/tools/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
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
                  'public/' + project.src,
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
                  'public/' + name,
                ]
              : ['speech.py', action, 'public/' + name]
          const result = await new Promise((resolve, reject) => {
            const child = spawn(bin, args, { windowsHide: true })
            let out = '',
              err = ''
            child.stdout.on('data', (d) => (out += d))
            child.stderr.on('data', (d) => (err += d))
            child.on('error', reject)
            child.stdin.on('error', () => {})
            child.stdin.end(data)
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
          project.layers.some(
            (l) => l.src && !/^[\w-]+\.[a-z0-9]+$/i.test(l.src),
          )
        )
          throw Error('Invalid project')
        if (url === '/save') {
          fs.copyFileSync('project.json', 'out/previous.json')
          fs.writeFileSync('project.json', JSON.stringify(project, null, 2))
          return res.end('Saved')
        }
        if (url === '/render' && !job.busy) {
          const base = 'out/film-' + Date.now()
          fs.writeFileSync(base + '.json', JSON.stringify({ project }))
          job = { busy: true }
          const proc = spawn(
            process.execPath,
            [
              'node_modules/@remotion/cli/remotion-cli.js',
              'render',
              'render.jsx',
              'Editor',
              base + '.mp4',
              '--props=' + base + '.json',
              '--browser-executable=C:/Program Files/Google/Chrome/Application/chrome.exe',
              '--concurrency=3',
              '--crf=16',
            ],
            { windowsHide: true },
          )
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
      const file =
        url === '/project.json' ||
        url === '/editor.css' ||
        /^\/out\/film-\d+\.mp4$/.test(url)
          ? url.slice(1)
          : /^\/[\w-]+\.[a-z0-9]+$/i.test(url)
            ? 'public' + url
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
      const ext = file.split('.').pop()
      res.writeHead(range ? 206 : 200, {
        'Cache-Control': 'no-store',
        'Content-Type':
          {
            css: 'text/css',
            mp4: 'video/mp4',
            webm: 'video/webm',
            wav: 'audio/wav',
            mp3: 'audio/mpeg',
            m4a: 'audio/mp4',
            jpg: 'image/jpeg',
            png: 'image/png',
          }[ext] || 'application/octet-stream',
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
      })
      fs.createReadStream(file, { start, end }).pipe(res)
    } catch (e) {
      res.writeHead(400)
      res.end(e.message)
    }
  })
  .listen(4173, '127.0.0.1', () => console.log('http://' + host))
