import { interfaceReel, interfaceScene, interfaceScenes } from './interface.mjs'
import { belongsTo } from './asset-refs.mjs'
import { atoms, atom, assemblies, assemble, reusePart } from './atoms.mjs'
import React, { useRef, useEffect, useState } from 'react'
import {
  Shapes,
  Search,
  GalleryHorizontalEnd,
  AudioLines,
  Layers,
  Type,
  Square,
  MessageCircle,
  Subtitles,
  Focus,
  Aperture,
  Video,
  Image as Picture,
  ShoppingBag,
  FileStack,
  Orbit,
  Workflow,
  MessagesSquare,
  Hash,
  Component,
  Flame,
  CloudUpload,
  Plus,
  Play,
  Eye,
  EyeOff,
  ChevronRight,
  Box,
  Map,
  Music,
  Camera,
  ArrowUpRight,
  AudioWaveform,
} from 'lucide-react'
import {
  musicMax,
  musicClips,
  layer,
  graphicTypes,
  sound,
  quickSounds,
} from './model.mjs'
import { scenes, scene, showcase } from './scenes.mjs'
import { productShowcase } from './product-sample.mjs'
import {
  vectorShowcase,
  vectorScene,
  vectorParts,
  vectorPart,
} from './vectors.mjs'
import { Box as Cube, PanelsTopLeft, MousePointer2 } from 'lucide-react'
import { cues } from './cues.mjs'
import { icons } from './graphics'
const tools = {
  Dashboard: PanelsTopLeft,
  Flow: Aperture,
  Vector: Shapes,
  Product3D: Cube,
  Card3D: PanelsTopLeft,
  Control: MousePointer2,
  Tile: PanelsTopLeft,
  Pointer: MousePointer2,
  Text: Type,
  Box: Square,
  Bubble: MessageCircle,
  Caption: Subtitles,
  Orbit,
  Documents: FileStack,
  Chat: MessagesSquare,
  Router: Workflow,
  Storm: Flame,
  Counter: Hash,
  Icon: Component,
  Delivery: Map,
  Catalog: ShoppingBag,
  Focus: Focus,
  Glow: Aperture,
  Camera: Camera,
  Video,
  Audio: AudioWaveform,
  Image: Picture,
}
export const labels = {
  Dashboard: 'Dashboard',
  Flow: 'Flow outro',
  Control: 'UI control',
  Tile: 'Flex tile',
  Vector: 'SVG',
  Product3D: '3D set',
  Card3D: '3D card',
  Focus: 'Area blur',
  Glow: 'Edge glow',
  Router: 'Routes',
  Storm: 'Burst',
  Delivery: 'Map card',
  Documents: 'Documents',
  Chat: 'Live chat',
  Box: 'Shape',
}
export function Tool({ type, size = 17 }) {
  const Icon = tools[type] || Box
  return <Icon size={size} />
}
const tabs = {
  Build: Shapes,
  Media: GalleryHorizontalEnd,
  Sound: AudioLines,
  Layers,
}
const names = ['Orbit', 'Delivery', 'Documents', 'Storm', 'Router', 'Catalog']
export function Library({
  savedParts,
  storeParts,
  audioMode,
  changeMode,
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
}) {
  const [tab, switchTab] = useState('Build'),
    [link, setLink] = useState(true),
    [search, find] = useState('')
  const [bucket, setBucket] = useState('private')
  const [query, setQuery] = useState('')
  const match = (name) =>
    name.toLowerCase().includes(query.trim().toLowerCase())
  const beds = musicClips(p)
  const bed = beds.length === 1 ? beds[0] : beds.find((l) => l.id === id)
  const parts = Object.keys(atoms).filter(match)
  const layouts = assemblies.filter(match)
  const interfaces = Object.keys(interfaceScenes).filter((name) =>
    match('Interface motion ' + name),
  )
  const savedMatches = savedParts.filter(
    (s) => belongsTo(s.clip, p.assetScope) && match(s.name),
  )
  const matches = [
    ...new Set(['Text', 'Box', 'Caption', 'Bubble', ...graphicTypes]),
  ].filter((type) =>
    (type + ' ' + (labels[type] || ''))
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  const soundRef = useRef(null)
  useEffect(() => () => soundRef.current?.pause(), [])
  function listen(src) {
    soundRef.current?.pause()
    const a = new Audio('/' + src)
    a.volume = 0.55
    soundRef.current = a
    a.play().catch(() => {})
  }
  function create(type, extra = {}) {
    const list = [
      layer(
        type,
        time,
        type === 'Flow' && typeof __NOVA_FLOW_ART__ !== 'undefined'
          ? { art: __NOVA_FLOW_ART__, ...extra }
          : extra,
      ),
    ]
    if (link && quickSounds[type])
      list.push(sound(quickSounds[type], time + (list[0].clickAt || 0), 0.28))
    insert(list)
  }
  const grid = (types) => (
    <div className="tools">
      {types.map((type) => (
        <button key={type} onClick={() => create(type)}>
          <Tool type={type} size={19} />
          {labels[type] || type}
        </button>
      ))}
    </div>
  )
  return (
    <aside className="library">
      <div className="tabs">
        {Object.entries(tabs).map(([name, Icon]) => (
          <button
            className={tab === name ? 'chosen' : ''}
            key={name}
            onClick={() => switchTab(name)}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}
      </div>
      <div className="scroll">
        {tab === 'Build' && (
          <>
            <label className="tool-search">
              <Search size={15} />
              <input
                type="search"
                aria-label="Search tools"
                placeholder="Search tools"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {query.trim() &&
              (matches.length
                ? grid(matches)
                : !parts.length &&
                  !layouts.length &&
                  !interfaces.length &&
                  !savedMatches.length && <p>No matching tools</p>)}
            {interfaces.length > 0 && (
              <details open={!!query.trim()}>
                <summary>Interface motion</summary>
                <button
                  className="wide"
                  onClick={() => open(interfaceReel({ withSound: link }))}
                >
                  Preview sequence · 11.23s <ArrowUpRight size={16} />
                </button>
                <h3>Insert as layers</h3>
                <div className="tools">
                  {interfaces.map((name) => (
                    <button
                      key={name}
                      onClick={() =>
                        insert(interfaceScene(name, time, { withSound: link }))
                      }
                    >
                      + {name}
                    </button>
                  ))}
                </div>
                {grid(['Tile', 'Control'])}
              </details>
            )}
            {savedMatches.map((item, i) => (
              <div className="line" key={i}>
                <button onClick={() => insert([reusePart(item.clip, time)])}>
                  + {item.name}
                </button>
                <button
                  aria-label={'Remove ' + item.name}
                  onClick={() => {
                    if (confirm('Remove saved part?'))
                      storeParts(savedParts.filter((p) => p !== item))
                  }}
                >
                  ×
                </button>
              </div>
            ))}
            {(parts.length > 0 || layouts.length > 0) && (
              <details open={!!query.trim()}>
                <summary>Motion parts · {parts.length}</summary>
                <div className="tools">
                  {parts.map((name) => (
                    <button
                      key={name}
                      onClick={() => insert([atom(name, time)])}
                    >
                      + {name}
                    </button>
                  ))}
                </div>
                {layouts.length > 0 && (
                  <>
                    <h3>Insert as layers</h3>
                    <div className="tools">
                      {layouts.map((name) => (
                        <button
                          key={name}
                          onClick={() => insert(assemble(name, time))}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </details>
            )}
          </>
        )}
        {tab === 'Build' && !query.trim() && (
          <>
            <button className="showcase wide" onClick={() => open(showcase())}>
              <div className="logo-mini">
                <Orbit size={27} />
              </div>
              <div>
                Motion studies<small>Motion preview · 24.5s</small>
              </div>
              <ArrowUpRight size={16} />
            </button>
            <button
              className="showcase wide"
              onClick={() => open(productShowcase())}
            >
              <div className="logo-mini">
                <Cube size={27} />
              </div>
              <div>
                Product in motion<small>3D demo · 23s</small>
              </div>
              <ArrowUpRight size={16} />
            </button>
            <h3>Essentials</h3>
            {grid(['Text', 'Box', 'Caption', 'Bubble'])}
            <h3>SVG illustration</h3>
            <button className="wide" onClick={() => open(vectorShowcase())}>
              <Shapes size={17} />
              Animated poster · 7s
              <ArrowUpRight size={15} />
            </button>
            <details>
              <summary>Add individual SVG layers</summary>
              <button className="wide" onClick={() => create('Vector')}>
                + Editable word
              </button>
              {['left', 'right', 'city'].map((group, i) => (
                <button
                  key={group}
                  className="wide"
                  onClick={() =>
                    insert(
                      vectorScene(time, {
                        group,
                        words: false,
                        effects: false,
                      }),
                    )
                  }
                >
                  + {['Left character', 'Right character', 'Skyline'][i]}
                </button>
              ))}
              <div className="gallery">
                {vectorParts.map(({ name, art }) => (
                  <button
                    key={name}
                    title={'Add ' + name}
                    onClick={() =>
                      insert([
                        vectorPart(
                          name,
                          time,
                          name === 'spark' ? { x: 540, y: 960 } : {},
                        ),
                      ])
                    }
                  >
                    <img src={'/' + art} alt="" />
                    <small>{name}</small>
                  </button>
                ))}
              </div>
            </details>
            <h3>Product motion</h3>
            {grid(['Product3D', 'Card3D', 'Pointer'])}
            <h3>Motion graphics</h3>
            {grid(
              graphicTypes.filter(
                (t) =>
                  ![
                    'Product3D',
                    'Card3D',
                    'Pointer',
                    'Vector',
                    'Tile',
                    'Control',
                  ].includes(t),
              ),
            )}
            <label className="line">
              Include sound cues
              <input
                type="checkbox"
                checked={link}
                onChange={() => setLink(!link)}
              />
            </label>
            <h3>Effects</h3>
            {grid(['Focus', 'Glow', 'Camera'])}
            <h3>Insert a scene</h3>
            {scenes.map((s, i) => (
              <button
                className="wide scene-row"
                key={s.title}
                onClick={() => insert(scene(i, time, link))}
              >
                <Tool type={names[i]} />
                <div>
                  {s.title}
                  <small>
                    {s.hint} · {s.seconds}s
                  </small>
                </div>
                <Plus size={14} />
              </button>
            ))}
            <h3>Vector badges</h3>
            <div className="badges">
              {Object.entries(icons).map(([name, Icon]) => (
                <button
                  key={name}
                  title={name}
                  onClick={() => create('Icon', { icon: name })}
                >
                  <Icon size={20} />
                </button>
              ))}
            </div>
            <button
              className="wide"
              onClick={() =>
                run(async () => media(await post('motion', {}), 'Video'))
              }
            >
              HyperFrames intro <ChevronRight size={14} />
            </button>
          </>
        )}
        {tab === 'Media' && (
          <>
            <label className="drop">
              <CloudUpload size={24} />
              Import privately<small>Images, video or audio</small>
              <input
                hidden
                type="file"
                accept="image/*,audio/*,video/*"
                onChange={(e) => {
                  upload(e.target.files[0])
                  e.target.value = ''
                }}
              />
            </label>
            <label className="drop">
              <Music size={18} /> Import sound effect
              <input
                hidden
                type="file"
                accept=".wav,.mp3,.m4a,.ogg"
                onChange={(e) => {
                  upload(e.target.files[0], 'Effects')
                  e.target.value = ''
                }}
              />
            </label>
            <h3>Assets</h3>
            <div className="actions">
              {[
                ['private', 'Private'],
                ['shared', 'Shared'],
                ['used', 'In use'],
              ].map(([key, title]) => (
                <button
                  key={key}
                  className={bucket === key ? 'primary' : ''}
                  onClick={() => setBucket(key)}
                >
                  {title}
                </button>
              ))}
            </div>
            <p>
              {bucket === 'private'
                ? 'Only this project. Select an eligible layer to share a copy.'
                : bucket === 'shared'
                  ? 'Reusable visuals and effects for all projects.'
                  : 'Media referenced by this timeline.'}
            </p>
            <div className="gallery">
              {assets
                .filter((a) =>
                  bucket === 'private'
                    ? a.src.startsWith('private/')
                    : bucket === 'shared'
                      ? a.src.startsWith('assets/')
                      : p.layers.some((l) =>
                          [l.src, l.art, ...(l.satellites || [])].includes(
                            a.src,
                          ),
                        ),
                )
                .map((a) => (
                  <button
                    key={a.src}
                    title={'Insert ' + a.name}
                    onClick={() => run(() => media(a.src, a.type, a.name))}
                  >
                    {a.type === 'Image' ? (
                      <img loading="lazy" src={'/' + a.src} />
                    ) : a.type === 'Video' ? (
                      <video preload="metadata" muted src={'/' + a.src} />
                    ) : (
                      <Music size={27} />
                    )}
                    <small>{a.name}</small>
                  </button>
                ))}
            </div>
          </>
        )}
        {tab === 'Sound' && (
          <>
            <section className="music-track">
              <h3>
                <Music size={16} /> Background music
              </h3>
              {beds.length > 0 && (
                <select
                  aria-label="Music clip"
                  value={bed?.id ?? ''}
                  onChange={(e) => select(e.target.value)}
                >
                  {!bed && <option value="">Choose a clip to replace</option>}
                  {beds.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.text || l.src} · {l.start.toFixed(1)}s
                    </option>
                  ))}
                </select>
              )}
              <label className="drop">
                {beds.length ? 'Replace music' : 'Import music'}
                <input
                  hidden
                  type="file"
                  disabled={beds.length > 0 && !bed}
                  accept=".wav,.mp3,.m4a,.ogg"
                  onChange={(e) => {
                    upload(e.target.files[0], 'Bed', bed?.id)
                    e.target.value = ''
                  }}
                />
              </label>
              <label className="channel">
                Max volume
                <input
                  aria-label="Maximum music volume"
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={Math.round(musicMax(p) * 100)}
                  onChange={(e) =>
                    change({
                      mix: { ...p.mix, Bed: Number(e.target.value) / 100 },
                    })
                  }
                />
                <output>{Math.round(musicMax(p) * 100)}%</output>
              </label>
              <p>
                Loops under your film. Music dips before speech and rises in
                pauses. Replacing the track keeps your maximum.
              </p>
            </section>
            <h3>Narration</h3>
            <label className="line">
              External audio only
              <input
                type="checkbox"
                disabled={!audioMode}
                checked={audioMode === 'external'}
                onChange={(e) =>
                  changeMode(e.target.checked ? 'external' : 'auto')
                }
              />
            </label>
            <p>
              Applies to this workspace. Turn on to skip Nova speech generation
              when Gemini or another app supplies the voice.
            </p>
            <label className="drop">
              Import voice at playhead
              <input
                hidden
                type="file"
                accept=".wav,.mp3,.m4a,.ogg"
                onChange={(e) => {
                  upload(e.target.files[0], 'Voice')
                  e.target.value = ''
                }}
              />
            </label>
            <h3>Sound effects</h3>
            <p>Preview a sound or add it at the playhead.</p>
            {Object.entries(cues).map(([name, [label, d]]) => (
              <div key={name} className="sample">
                <button
                  aria-label={'Preview ' + label}
                  onClick={() =>
                    listen('assets/effects/nova-fx-' + name + '.wav')
                  }
                >
                  <Play size={14} />
                </button>
                <span>
                  {label}
                  <small>{d}s</small>
                </span>
                <button
                  aria-label={'Add ' + label}
                  onClick={() => insert([sound(name, time)])}
                >
                  <Plus size={16} />
                </button>
              </div>
            ))}
            <h3>Mixer</h3>
            {['Voice', 'Effects', 'Media'].map((bus) => (
              <label className="channel" key={bus}>
                {bus}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step=".01"
                  value={p.mix?.[bus] ?? 1}
                  onChange={(e) =>
                    change({ mix: { ...p.mix, [bus]: +e.target.value } })
                  }
                />
                {Math.round((p.mix?.[bus] ?? 1) * 100)}%
              </label>
            ))}
            <p>
              Set the music maximum above. Route narration to Voice for
              automatic ducking.
            </p>
          </>
        )}
        {tab === 'Layers' && (
          <>
            <h3>Layers · {p.layers.length}</h3>
            <input
              className="search"
              placeholder="Find a layer"
              value={search}
              onChange={(e) => find(e.target.value)}
            />
            {[...p.layers]
              .reverse()
              .filter((q) =>
                (q.type + ' ' + q.text)
                  .toLowerCase()
                  .includes(search.toLowerCase()),
              )
              .map((q) => (
                <div
                  className={'layer-row ' + (q.id === id ? 'selected' : '')}
                  key={q.id}
                >
                  <button
                    onClick={() => {
                      select(q.id)
                      seek(q.start)
                    }}
                  >
                    <Tool type={q.type} />
                    <span>{q.text || q.type}</span>
                  </button>
                  <button
                    aria-label="Toggle layer"
                    onClick={() =>
                      change({
                        layers: p.layers.map((x) =>
                          q === x ? { ...x, hidden: !x.hidden } : x,
                        ),
                      })
                    }
                  >
                    {q.hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              ))}
          </>
        )}
      </div>
    </aside>
  )
}
