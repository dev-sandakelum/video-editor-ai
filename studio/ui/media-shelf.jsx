import React, { useEffect, useRef, useState } from 'react'
import {
  AudioLines,
  CloudUpload,
  Expand,
  Film,
  Music,
  Plus,
  Search,
  X,
} from 'lucide-react'
import { appStrip, groupMedia, sharedEntry } from '../motion/shared-media.js'
import { socialIcons } from '../motion/social-icons.js'
import { vectorScene } from '../motion/vectors.js'
import { sound } from '../system/model.js'

const categories = [
  'MCP',
  'Apps',
  'Parts',
  'Study',
  'Photos',
  'Effects',
  'Audio',
  'Other',
]

function Preview({ asset, close, add }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog
      className="asset-preview"
      ref={ref}
      onClose={close}
      aria-label={'Preview ' + asset.name}
    >
      <div>
        <strong>{asset.name}</strong>
        <button aria-label="Close preview" onClick={close}>
          <X size={17} />
        </button>
      </div>
      {asset.type === 'Image' ? (
        <img src={'/' + asset.src} alt={asset.name} />
      ) : asset.type === 'Video' ? (
        <video controls src={'/' + asset.src} />
      ) : (
        <audio controls src={'/' + asset.src} />
      )}
      <div>
        <small>{asset.src.split('/').at(-1)}</small>
        <button
          className="primary"
          onClick={() => {
            close()
            add(asset)
          }}
        >
          <Plus size={15} />
          Insert
        </button>
      </div>
    </dialog>
  )
}

export function MediaShelf({
  p,
  assets,
  media,
  upload,
  run,
  insert,
  time,
  link,
}) {
  const [bucket, setBucket] = useState('shared')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [preview, setPreview] = useState(null)
  const [selection, pick] = useState(null)
  const shared = bucket === 'shared'
  const used = new Set(
    p.layers.flatMap((l) => [l.src, l.art, ...(l.satellites || [])]),
  )
  const source = assets.filter((a) =>
    bucket === 'used'
      ? used.has(a.src)
      : shared
        ? a.src.startsWith('assets/')
        : /^(projects|private)\//.test(a.src),
  )
  const all = groupMedia(source)
  const groups = groupMedia(source, query, category)
  const headings = categories.filter((c) => groups.has(c))
  function choose(next, filter = 'All') {
    setBucket(next)
    setCategory(filter)
    setQuery('')
    pick(null)
  }
  function add(asset) {
    run(() => media(asset.src, asset.type, asset.name))
  }
  function toggle(id) {
    pick((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 5
          ? [...prev, id]
          : prev,
    )
  }
  function animate() {
    const clips = [appStrip(selection, time)]
    if (link) clips.push(sound('click', time + 6 * 0.59, 0.16))
    insert(clips)
    pick(null)
  }
  return (
    <div className="media-shelf">
      <div className="media-controls">
        {!selection && (
          <>
            <div className="asset-imports">
              {['Media', 'Effects'].map((bus, i) => (
                <label
                  key={bus}
                  title={
                    i
                      ? 'Import a private sound effect'
                      : 'Import images, video or audio privately'
                  }
                >
                  {i ? <AudioLines size={16} /> : <CloudUpload size={16} />}
                  {i ? 'Import SFX' : 'Import privately'}
                  <input
                    type="file"
                    accept={
                      i ? '.wav,.mp3,.m4a,.ogg' : 'image/*,audio/*,video/*'
                    }
                    onChange={(e) => {
                      const file = e.target.files[0]
                      if (file) {
                        upload(file, bus)
                        choose('private')
                      }
                      e.target.value = ''
                    }}
                  />
                </label>
              ))}
            </div>
            <div className="asset-scopes">
              {[
                ['shared', 'Shared'],
                ['private', 'Private'],
                ['used', 'In use'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  aria-pressed={bucket === key}
                  onClick={() => choose(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </>
        )}
        <label className="tool-search">
          <Search size={15} />
          <input
            type="search"
            aria-label="Search media"
            placeholder={
              'Search ' +
              (category === 'All'
                ? source.length + ' assets'
                : category.toLowerCase())
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {shared && !selection && (
          <div className="asset-filters">
            {['All', ...categories.filter((c) => all.has(c))].map((c) => (
              <button
                key={c}
                aria-pressed={c === category}
                onClick={() => choose('shared', c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}
        {shared &&
          category === 'Apps' &&
          (selection ? (
            <div className="strip-builder">
              <div>
                {selection.map((id) => (
                  <button
                    key={id}
                    title={'Remove ' + socialIcons[id].name}
                    onClick={() => toggle(id)}
                  >
                    <img
                      alt={socialIcons[id].name}
                      src={'/' + socialIcons[id].src}
                    />
                  </button>
                ))}
                {Array.from({ length: 5 - selection.length }, (_, i) => (
                  <span key={i}>{i + 1 + selection.length}</span>
                ))}
              </div>
              <small>Pick 5 apps. The third gets clicked.</small>
              <div>
                <button onClick={() => pick(null)}>Cancel</button>
                <button
                  className="primary"
                  disabled={selection.length !== 5}
                  onClick={animate}
                >
                  Insert · 6s
                </button>
              </div>
            </div>
          ) : (
            <button className="asset-action" onClick={() => pick([])}>
              <Film size={15} />
              Animate apps
            </button>
          ))}
        {shared && category === 'Study' && (
          <button
            className="asset-action"
            onClick={() =>
              insert(vectorScene(time, { words: false, effects: false }))
            }
          >
            <Plus size={15} />
            Insert as layers · 7s
          </button>
        )}
      </div>
      <div className="asset-results" key={bucket + category + query}>
        {!groups.size && (
          <p role="status">
            {query
              ? 'No matches. Try another name.'
              : bucket === 'used'
                ? 'Add media to see it here.'
                : bucket === 'private'
                  ? 'Imports for this project appear here.'
                  : 'No shared assets found.'}
          </p>
        )}
        {headings.map((group) => (
          <section key={group}>
            <h3>
              {group === 'Other' ? 'Media' : group}{' '}
              <span>{groups.get(group).length}</span>
              {shared && category === 'All' && (
                <button onClick={() => choose('shared', group)}>See all</button>
              )}
            </h3>
            <div
              className={'asset-tiles ' + (group === 'Apps' ? 'app-tiles' : '')}
            >
              {groups.get(group).map((a) => {
                const id = sharedEntry(a.src)?.id
                const index = selection?.indexOf(id) ?? -1
                const action = selection ? 'Select ' : 'Insert '
                return (
                  <div className="asset-tile" key={a.src}>
                    <button
                      className="asset-add"
                      aria-label={action + a.name}
                      title={action + a.name}
                      aria-pressed={selection ? index >= 0 : undefined}
                      disabled={selection?.length === 5 && index < 0}
                      onClick={() => (selection ? toggle(id) : add(a))}
                    >
                      {a.type === 'Image' ? (
                        <img loading="lazy" src={'/' + a.src} alt="" />
                      ) : a.type === 'Video' ? (
                        <video preload="metadata" muted src={'/' + a.src} />
                      ) : (
                        <Music size={24} />
                      )}
                      <small>{a.name}</small>
                      {index >= 0 && <b>{index + 1}</b>}
                    </button>
                    {!selection && (
                      <button
                        className="asset-expand"
                        aria-label={'Preview ' + a.name}
                        title="Preview"
                        onClick={() => setPreview(a)}
                      >
                        <Expand size={13} />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>
      {preview && (
        <Preview asset={preview} close={() => setPreview(null)} add={add} />
      )}
    </div>
  )
}
