import React, { useRef, useEffect, useState } from 'react'
import {
  Shapes,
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
import { layer, graphicTypes, sound, quickSounds } from './model.mjs'
import { scenes, scene, showcase } from './scenes.mjs'
import { productShowcase } from './product-sample.mjs'
import { Box as Cube, PanelsTopLeft, MousePointer2 } from 'lucide-react'
import { cues } from './cues.mjs'
import { icons } from './graphics'
const tools = {
  Product3D: Cube,
  Card3D: PanelsTopLeft,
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
    [voiced, setVoiced] = useState(true),
    [search, find] = useState('')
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
    const list = [layer(type, time, extra)]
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
            <button className="showcase wide" onClick={() => open(showcase())}>
              <div className="logo-mini">
                <Orbit size={27} />
              </div>
              <div>
                Motion studies<small>Narrated sample · 24.5s</small>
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
            <h3>Product motion</h3>
            {grid(['Product3D', 'Card3D', 'Pointer'])}
            <h3>Motion graphics</h3>
            {grid(
              graphicTypes.filter(
                (t) => !['Product3D', 'Card3D', 'Pointer'].includes(t),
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
            <label className="line">
              Include narration
              <input
                type="checkbox"
                checked={voiced}
                onChange={(e) => setVoiced(e.target.checked)}
              />
            </label>
            {scenes.map((s, i) => (
              <button
                className="wide scene-row"
                key={s.title}
                onClick={() => insert(scene(i, time, link, voiced))}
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
              Import media<small>Images, video or audio</small>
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
            <h3>Project library</h3>
            <div className="gallery">
              {assets
                .filter((a) => !a.src.startsWith('nova-fx-'))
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
            <h3>Sound effects</h3>
            <p>Preview a sound or add it at the playhead.</p>
            {Object.entries(cues).map(([name, [label, d]]) => (
              <div key={name} className="sample">
                <button
                  aria-label={'Preview ' + label}
                  onClick={() => listen('nova-fx-' + name + '.wav')}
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
            {['Voice', 'Effects', 'Media', 'Bed'].map((bus) => (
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
              Assign imported background audio to Bed. Enable ducking on its
              clip to lower it during narration.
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
