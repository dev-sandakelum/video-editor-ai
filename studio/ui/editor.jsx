import { agentReel } from '../motion/agent-motion.js'
import { socialReel } from '../motion/social-motion.js'
import { sharedEntry } from '../motion/shared-media.js'
import { interfaceReel } from '../motion/interface.js'
import { validScope, belongsTo, canShare } from '../system/asset-refs.js'
import { atomReel } from '../motion/atoms.js'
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
  CloudUpload,
  Play,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import { Film } from '../motion/film.jsx'
import {
  blank,
  voiceClips,
  voiceSources,
  setMusicSource,
  musicClips,
  layer,
  poseFields,
  pose,
  round,
  cameraAt,
  screen,
} from '../system/model.js'
import { showcase } from '../motion/scenes.js'
import { productShowcase } from '../motion/product-sample.js'
import { vectorShowcase } from '../motion/vectors.js'
import { demoDashboard, motionReel } from '../motion/dashboard.js'
import { splitTimelineClip } from '../motion/product-motion.js'
import { Inspector } from './inspector.jsx'
import { Timeline } from './timeline.jsx'
import { Library } from './library.jsx'
async function send(path, data, scope, bus = 'Media') {
  const r = await fetch('/' + path, {
    method: 'POST',
    headers: {
      'x-nova-project': scope,
      'x-nova-bus': bus,
      ...(data instanceof File
        ? {
            'x-nova-name': data.name
              .replace(/\.[^.]+$/, '')
              .replace(/[^a-zA-Z0-9_-]/g, '-')
              .slice(0, 44),
          }
        : {}),
    },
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
function scoped(data) {
  if (data.assetScope != null && !validScope(data.assetScope))
    throw Error('Invalid project scope')
  return data.assetScope ? data : { ...data, assetScope: crypto.randomUUID() }
}
function fileEntry(src) {
  return {
    src,
    name:
      sharedEntry(src)?.name ||
      localStorage.getItem('nova:' + src) ||
      src.split('/').at(-1),
    type: typeOf(src),
  }
}
function Editor({ initial: source }) {
  const [folders, setFolders] = useState([])
  const refreshFolders = () =>
    fetch('/projects')
      .then((r) => r.json())
      .then(setFolders)
  useEffect(() => {
    refreshFolders()
  }, [])
  const [initial] = useState(() => scoped(source))
  const initialFrame = 0
  const [savedParts, setParts] = useState(() => {
    try {
      const a = JSON.parse(localStorage.getItem('nova.parts.v1'))
      return Array.isArray(a) ? a : []
    } catch {
      return []
    }
  })
  function storeParts(items) {
    try {
      localStorage.setItem('nova.parts.v1', JSON.stringify(items))
      setParts(items)
    } catch {
      say('Cannot save parts in browser storage')
    }
  }
  const [p, set] = useState(initial),
    [id, select] = useState(),
    [f, frame] = useState(initialFrame),
    [msg, say] = useState(''),
    [job, status] = useState({}),
    [busy, lock] = useState(false)
  const [playing, play] = useState(false),
    [large, enlarge] = useState(false),
    [library, list] = useState([])
  const scope = p.assetScope
  window.novaScope = scope
  const post = (path, data, bus) => send(path, data, scope, bus)
  const sources = JSON.stringify(voiceSources(p))
  const [voiceActivity, setVoiceActivity] = useState({})
  useEffect(() => {
    let active = true
    if (sources === '[]') {
      setVoiceActivity({})
      return
    }
    send('voice-activity', { sources: JSON.parse(sources) }, scope)
      .then((result) => {
        if (active) setVoiceActivity(JSON.parse(result))
      })
      .catch(() => {
        if (active) {
          setVoiceActivity({})
          say('Using clip timing for music ducking')
        }
      })
    return () => {
      active = false
    }
  }, [sources, scope])
  const assets = library.filter(
    (a) =>
      (!a.src.startsWith('projects/') && !a.src.startsWith('private/')) ||
      a.src.startsWith('projects/' + scope + '/assets/') ||
      a.src.startsWith('private/' + scope + '/'),
  )
  for (const l of p.layers)
    for (const ref of [l.src, l.art, ...(l.satellites || [])])
      if (ref && !assets.some((a) => a.src === ref)) assets.push(fileEntry(ref))
  useEffect(() => {
    let active = true
    fetch('/assets', { headers: { 'x-nova-project': scope } })
      .then((r) => r.json())
      .then((names) => {
        if (active) list(names.map(fileEntry))
      })
      .catch(() => say('Could not load project assets'))
    return () => {
      active = false
    }
  }, [scope])
  async function share() {
    if (
      !confirm(
        'Copy this entire file into the shared library? Only reusable visuals and sound effects without speech or music belong here.',
      )
    )
      return
    const src = await post('share', { data: p, id: l.id })
    list((old) =>
      old.some((a) => a.src === src) ? old : [fileEntry(src), ...old],
    )
    say('Available in Media → Shared')
  }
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
      if (
        e.target.matches('input,select,textarea') ||
        e.target.closest('dialog') ||
        busy
      )
        return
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
      (t > 0 || (t === 0 && q.keys.some((k) => k.t === 0))) &&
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
  async function media(src, type, name = src, bus = 'Media', replaceId) {
    const entry = sharedEntry(src)
    if (entry && bus === 'Media') return insert([entry.create(time)])
    if (bus === 'Media' && src.split('/').at(-1).startsWith('bed-')) bus = 'Bed'
    if (
      src.startsWith('assets/effects/') ||
      src.split('/').at(-1).startsWith('fx-')
    )
      bus = 'Effects'
    if (/^(speech|voice)-/.test(src.split('/').at(-1))) bus = 'Voice'
    const el = document.createElement(type === 'Audio' ? 'audio' : 'video')
    if (type !== 'Image')
      await new Promise((ok, no) => {
        el.onloadedmetadata = ok
        el.onerror = () => no(Error('Unsupported media codec'))
        el.src = '/' + src
      })
    if (
      bus === 'Bed' &&
      (type !== 'Audio' ||
        !Number.isFinite(el.duration) ||
        el.duration < 1 / 30)
    )
      throw Error('Choose a supported music file')
    localStorage.setItem('nova:' + src, name)
    list((old) =>
      old.some((a) => a.src === src) ? old : [{ src, type, name }, ...old],
    )
    if (bus === 'Bed') {
      const next = setMusicSource(p, src, name, { id: replaceId })
      player.current.pause()
      change(next)
      select(replaceId ?? musicClips(next)[0].id)
      return
    }
    insert([
      /\.svg$/i.test(src)
        ? layer('Vector', time, { art: src, text: name || src })
        : layer(type, time, {
            src,
            text: name,
            bus,
            duration:
              type === 'Image' ? 4 : Math.max(1 / 30, round(el.duration)),
          }),
    ])
  }
  function upload(file, bus = 'Media', replaceId) {
    if (
      file &&
      bus === 'Effects' &&
      /(?:^|[-_ ])(?:speech|voice|tts|narration|music|bed)(?:[-_ .]|$)/i.test(
        file.name,
      )
    )
      return say('Use Import voice or Import privately for this audio.')
    if (file)
      run(async () =>
        media(
          await post(
            'upload.' + file.name.split('.').pop().toLowerCase(),
            file,
            bus,
          ),
          typeOf(file.name),
          file.name,
          bus,
          replaceId,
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
  function open(data, fromDisk = false) {
    if (
      !Array.isArray(data.layers) ||
      !Number.isFinite(data.seconds) ||
      data.seconds < 1 ||
      data.layers.some(
        (x) =>
          !Array.isArray(x.keys) ||
          typeof x.text !== 'string' ||
          !belongsTo(x, data.assetScope),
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
    const next = scoped(data)
    if (fromDisk) saved.current = next
    set(next)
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
          <select
            aria-label="Project folders"
            title={'projects/' + scope + '/'}
            value={folders.includes(scope) ? scope : ''}
            onFocus={refreshFolders}
            onChange={(e) => {
              const id = e.target.value
              if (id)
                run(async () => {
                  const response = await fetch(
                    '/project.json?id=' + encodeURIComponent(id),
                  )
                  if (!response.ok) throw Error('Cannot open project')
                  open(await response.json(), true)
                })
            }}
          >
            <option value="" disabled>
              Projects
            </option>
            {folders.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
          <button
            title="New project folder"
            onClick={() => {
              const name = prompt('Project name')
              if (!name?.trim()) return
              const id = name
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .slice(0, 65)
              if (!validScope(id) || folders.includes(id))
                return say(
                  'Choose a unique project name starting with a letter or number',
                )
              open({ ...blank, name: name.trim(), assetScope: id })
            }}
          >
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
          <button
            title="Save and download project ZIP including private media"
            onClick={() =>
              run(async () => {
                const url = await post('zip', p)
                saved.current = p
                await refreshFolders()
                const link = document.createElement('a')
                link.href = url
                link.download = scope + '.zip'
                link.click()
                say('ZIP saved in projects/' + scope + '/exports')
              })
            }
          >
            ZIP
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
              await refreshFolders()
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
              await post('save', p)
              saved.current = p
              await refreshFolders()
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
          savedParts={savedParts}
          storeParts={storeParts}
          audioMode={job.audioMode}
          changeMode={(mode) =>
            run(async () => {
              const audioMode = await post('audio-mode', { mode })
              status((j) => ({ ...j, audioMode }))
            })
          }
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
                voiceActivity,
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
              <div className="start-hint">
                <div className="upload-art">
                  <CloudUpload size={30} />
                </div>
                <strong>Start your film</strong>
                <span>Drop media here or add a layer</span>
                <button
                  className="primary"
                  onClick={(e) => e.currentTarget.nextElementSibling.click()}
                >
                  Import media
                </button>
                <input
                  hidden
                  type="file"
                  accept="image/*,audio/*,video/*"
                  onChange={(e) => {
                    upload(e.target.files[0])
                    e.target.value = ''
                  }}
                />
                <button onClick={() => open(showcase())}>
                  <Play size={13} />
                  Preview sample
                </button>
              </div>
            )}
          </div>
        </article>
        <Inspector
          share={canShare(p, l) ? () => run(share) : null}
          savePart={() => {
            const name = prompt(
              'Save this layer in Build',
              (l.text || l.type).slice(0, 35),
            )?.trim()
            if (name)
              storeParts([{ name, clip: structuredClone(l) }, ...savedParts])
          }}
          audioMode={job.audioMode}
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
        voiceActivity={voiceActivity}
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
fetch('/project.json')
  .then((r) => r.json())
  .then((initial) =>
    createRoot(document.querySelector('#root')).render(
      <Editor
        initial={
          new URLSearchParams(location.search).has('agents')
            ? agentReel()
            : new URLSearchParams(location.search).has('social')
              ? socialReel()
              : new URLSearchParams(location.search).has('interface')
                ? interfaceReel()
                : new URLSearchParams(location.search).has('parts')
                  ? atomReel()
                  : new URLSearchParams(location.search).has('effects')
                    ? motionReel()
                    : new URLSearchParams(location.search).has('dashboard')
                      ? demoDashboard()
                      : new URLSearchParams(location.search).has('vectors')
                        ? vectorShowcase()
                        : new URLSearchParams(location.search).has('product')
                          ? productShowcase()
                          : new URLSearchParams(location.search).has('sample')
                            ? showcase()
                            : initial
        }
      />,
    ),
  )
