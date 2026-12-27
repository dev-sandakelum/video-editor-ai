import React, { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Player } from '@remotion/player'
import {
  Download,
  Undo2,
  Redo2,
  Plus,
  FolderOpen,
  Save,
  ArrowUpRight,
  FileJson,
  Aperture,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import { Film } from './film'
import {
  blank,
  voiceClips,
  layer,
  poseFields,
  pose,
  round,
  cameraAt,
  screen,
} from './model.mjs'
import { showcase } from './scenes.mjs'
import { productShowcase } from './product-sample.mjs'
import { splitTimelineClip } from './product-motion.mjs'
import { Inspector } from './inspector'
import { Timeline } from './timeline'
import { Library } from './library'
async function post(path, data) {
  const r = await fetch('/' + path, {
    method: 'POST',
    body: data instanceof File ? data : JSON.stringify(data),
  })
  const msg = await r.text()
  if (!r.ok) throw Error(msg)
  return msg
}
const typeOf = (src) =>
  /\.(mp3|wav|ogg|m4a)$/i.test(src)
    ? 'Audio'
    : /\.(mp4|mov|webm)$/i.test(src)
      ? 'Video'
      : 'Image'
function Editor({ initial, files }) {
  const initialFrame = 0
  const [p, set] = useState(initial),
    [id, select] = useState(),
    [f, frame] = useState(initialFrame),
    [msg, say] = useState(''),
    [job, status] = useState({}),
    [busy, lock] = useState(false)
  const [playing, play] = useState(false),
    [large, enlarge] = useState(false),
    [assets, list] = useState(
      files.map((src) => ({
        src,
        name: localStorage.getItem('nova:' + src) || src,
        type: typeOf(src),
      })),
    )
  const player = useRef(),
    stage = useRef(),
    past = useRef([]),
    future = useRef([]),
    saved = useRef(initial)
  const layers = p.layers,
    l = layers.find((q) => q.id === id),
    time = f / 30
  const [inspect, showInspector] = useState(false)
  useEffect(() => showInspector(Boolean(id)), [id])
  useEffect(() => {
    const ref = player.current
    const update = (e) => frame(e.detail.frame)
    const start = () => play(true),
      stop = () => play(false)
    ref.addEventListener('frameupdate', update)
    ref.addEventListener('play', start)
    ref.addEventListener('pause', stop)
    ref.addEventListener('ended', stop)
    const timer = setInterval(
      () =>
        fetch('/status')
          .then((r) => r.json())
          .then(status)
          .catch(() => say('Offline')),
      1500,
    )
    return () => {
      clearInterval(timer)
      ref.removeEventListener('frameupdate', update)
      ref.removeEventListener('play', start)
      ref.removeEventListener('pause', stop)
      ref.removeEventListener('ended', stop)
    }
  }, [])
  useEffect(() => {
    const keys = (e) => {
      if (e.target.matches('input,select,textarea') || busy) return
      if (e.code === 'Space') {
        e.preventDefault()
        player.current.toggle()
      }
      if (e.key === 'Escape') {
        enlarge(false)
        select(null)
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        seek(time + (e.key === 'ArrowRight' ? 1 : -1) / 30)
      }
      if (e.ctrlKey && e.code === 'KeyZ') {
        e.preventDefault()
        e.shiftKey ? travel(future, past) : travel(past, future)
      }
    }
    const warn = (e) => {
      if (p !== saved.current) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('keydown', keys)
    window.addEventListener('beforeunload', warn)
    return () => {
      window.removeEventListener('keydown', keys)
      window.removeEventListener('beforeunload', warn)
    }
  })
  function seek(t) {
    player.current.seekTo(
      Math.min(Math.round(p.seconds * 30) - 1, Math.max(0, Math.round(t * 30))),
    )
  }
  function remember() {
    past.current = [...past.current.slice(-70), p]
    future.current = []
    say('')
  }
  function change(o) {
    remember()
    set({ ...p, ...o })
  }
  function update(q, o) {
    const t = round(time - q.start)
    if (
      t > 0 &&
      t < q.duration &&
      q.keys.length &&
      Object.keys(o).every((k) => poseFields(q).includes(k))
    ) {
      o = {
        keys: [
          ...q.keys.filter((k) => Math.abs(k.t - t) > 0.016),
          { ...pose(q, t), ...o, t },
        ],
      }
    }
    return { ...p, layers: layers.map((x) => (x === q ? { ...x, ...o } : x)) }
  }
  function patch(o) {
    remember()
    set(update(l, o))
  }
  function travel(a, b) {
    if (a.current.length) {
      b.current.push(p)
      set(a.current.pop())
      select(null)
      say('')
    }
  }
  function insert(items) {
    if (!items.length) return
    player.current.pause()
    select(items[0].id)
    change({
      layers: [...layers, ...items],
      seconds: Math.max(
        p.seconds,
        ...items.map((x) => Math.ceil(x.start + x.duration - 0.0001)),
      ),
    })
  }
  function move(e, fn) {
    e.preventDefault()
    e.stopPropagation()
    player.current.pause()
    let moved = false
    const on = (v) => {
      const dx = v.clientX - e.clientX,
        dy = v.clientY - e.clientY
      if (!moved && Math.hypot(dx, dy) < 2) return
      if (!moved) remember()
      moved = true
      fn(dx, dy)
    }
    window.addEventListener('pointermove', on)
    window.addEventListener(
      'pointerup',
      () => window.removeEventListener('pointermove', on),
      { once: true },
    )
  }
  function drag(e, q) {
    select(q.id)
    const cam = screen(q) ? { angle: 0, scale: 1 } : cameraAt(layers, f)
    const k = 1920 / stage.current.clientHeight / cam.scale,
      a = (-cam.angle * Math.PI) / 180
    const start = pose(q, time - q.start)
    move(e, (x, y) =>
      set(
        update(q, {
          x: Math.round(start.x + (x * Math.cos(a) - y * Math.sin(a)) * k),
          y: Math.round(start.y + (y * Math.cos(a) + x * Math.sin(a)) * k),
        }),
      ),
    )
  }
  async function run(fn) {
    if (busy) return
    try {
      lock(true)
      say('')
      await fn()
    } catch (e) {
      say(e.message.slice(0, 150))
    } finally {
      lock(false)
    }
  }
  useEffect(() => {
    if (msg === 'Saved' || msg === 'Rendering') {
      const timer = setTimeout(() => say(''), 2200)
      return () => clearTimeout(timer)
    }
  }, [msg])
  async function media(src, type, name = src, bus = 'Media') {
    const el = document.createElement(type === 'Audio' ? 'audio' : 'video')
    if (type !== 'Image')
      await new Promise((ok, no) => {
        el.onloadedmetadata = ok
        el.onerror = () => no(Error('Unsupported media codec'))
        el.src = '/' + src
      })
    localStorage.setItem('nova:' + src, name)
    list((old) =>
      old.some((a) => a.src === src) ? old : [{ src, type, name }, ...old],
    )
    insert([
      layer(type, time, {
        src,
        text: name,
        bus,
        duration: type === 'Image' ? 4 : Math.max(1 / 30, round(el.duration)),
      }),
    ])
  }
  function upload(file) {
    if (file)
      run(async () =>
        media(
          await post(
            'upload.' + file.name.split('.').pop().toLowerCase(),
            file,
          ),
          typeOf(file.name),
          file.name,
        ),
      )
  }
  function split() {
    try {
      const parts = splitTimelineClip(l, time)
      change({ layers: layers.flatMap((x) => (x === l ? parts : [x])) })
      select(parts[1].id)
    } catch (err) {
      say(err.message)
    }
  }
  function open(data) {
    if (
      !Array.isArray(data.layers) ||
      !Number.isFinite(data.seconds) ||
      data.seconds < 1 ||
      data.layers.some(
        (x) =>
          !Array.isArray(x.keys) ||
          typeof x.text !== 'string' ||
          (x.src && !/^[\w-]+\.[a-z0-9]+$/i.test(x.src)),
      )
    )
      throw Error('Invalid project')
    if (
      p !== saved.current &&
      !confirm('Switch projects? You can undo to recover your changes.')
    )
      return
    player.current.pause()
    remember()
    select(null)
    seek(0)
    set(data)
  }
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)]))
    a.download = p.name + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }
  return (
    <div
      className={'app ' + (large ? 'large ' : '') + (inspect ? 'inspect' : '')}
    >
      <header inert={busy}>
        <b>
          <Aperture size={24} />
          Nova
        </b>
        <div className="actions">
          <button title="New project" onClick={() => open(blank)}>
            <Plus size={17} />
          </button>
          <label title="Open JSON">
            <FolderOpen size={17} />
            <input
              hidden
              type="file"
              accept=".json"
              onChange={(e) => {
                const file = e.target.files[0]
                e.target.value = ''
                if (file) run(async () => open(JSON.parse(await file.text())))
              }}
            />
          </label>
          <button title="Download project JSON" onClick={download}>
            <FileJson size={17} />
          </button>
        </div>
        <input
          aria-label="Project name"
          value={p.name}
          onChange={(e) => change({ name: e.target.value })}
        />
        <button
          title="Undo"
          disabled={!past.current.length}
          onClick={() => travel(past, future)}
        >
          <Undo2 size={16} />
        </button>
        <button
          title="Redo"
          disabled={!future.current.length}
          onClick={() => travel(future, past)}
        >
          <Redo2 size={16} />
        </button>
        <small title={msg}>
          {busy
            ? 'Working…'
            : job.busy
              ? job.progress || 'Rendering…'
              : msg || job.error || (saved.current !== p ? 'Unsaved' : '')}
        </small>
        {job.file && (
          <a href={job.file} title="Download last export" download>
            <Download size={16} />
          </a>
        )}
        <button
          onClick={() =>
            run(async () => {
              say(await post('save', p))
              saved.current = p
            })
          }
        >
          <Save size={15} />
          Save
        </button>
        <button
          className="primary"
          disabled={job.busy || !layers.length}
          onClick={() =>
            run(async () => {
              if (
                !voiceClips(p).length &&
                !confirm(
                  'There is no active Voice clip. Export without narration?',
                )
              )
                return
              say(await post('render', p))
              status({ busy: true })
            })
          }
        >
          {job.busy ? 'Rendering…' : 'Export'}
          <span>MP4</span> <ArrowUpRight size={16} />
        </button>
      </header>
      <main inert={busy}>
        <div className="switcher">
          <button
            className={!inspect ? 'on' : ''}
            onClick={() => showInspector(false)}
          >
            Library
          </button>
          <button
            className={inspect ? 'on' : ''}
            onClick={() => showInspector(true)}
          >
            Inspector
          </button>
        </div>
        <Library
          {...{
            p,
            id,
            time,
            select,
            change,
            insert,
            open,
            run,
            post,
            media,
            assets,
            upload,
            seek,
          }}
        />
        <article
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            upload(e.dataTransfer.files[0])
          }}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) select(null)
          }}
        >
          <div className="guide">9:16</div>
          <button
            className="expand"
            title="Toggle theater view"
            onClick={() => enlarge(!large)}
          >
            {large ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <div ref={stage} className="stage">
            <Player
              ref={player}
              component={Film}
              initialFrame={initialFrame}
              inputProps={{
                project: p,
                edit: { selected: playing ? null : id, drag },
              }}
              compositionWidth={1080}
              compositionHeight={1920}
              fps={30}
              durationInFrames={Math.round(p.seconds * 30)}
              numberOfSharedAudioTags={12}
              style={{ width: '100%', height: '100%' }}
            />
            {!layers.length && (
              <button className="start-hint" onClick={() => open(showcase())}>
                <Aperture size={36} />
                Preview the sample
              </button>
            )}
          </div>
        </article>
        <Inspector
          key={id || 'canvas'}
          {...{
            l,
            p,
            time,
            patch,
            change,
            insert,
            media,
            assets,
            run,
            post,
            seek,
            select,
            split,
          }}
        />
      </main>
      <Timeline
        {...{ p, l, time, select, seek, move, set, player, split, playing }}
      />
      {(msg || job.error) && (
        <button onClick={() => say('')} className="toast">
          {msg || job.error}
        </button>
      )}
    </div>
  )
}
Promise.all([
  fetch('/project.json').then((r) => r.json()),
  fetch('/assets').then((r) => r.json()),
]).then(([initial, files]) =>
  createRoot(document.querySelector('#root')).render(
    <Editor
      initial={
        new URLSearchParams(location.search).has('product')
          ? productShowcase()
          : new URLSearchParams(location.search).has('sample')
            ? showcase()
            : initial
      }
      files={files}
    />,
  ),
)
