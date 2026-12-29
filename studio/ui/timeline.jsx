import React, { useMemo, useEffect, useState, useRef } from 'react'
import {
  SkipBack,
  Play,
  Pause,
  Scissors,
  ZoomIn,
  ZoomOut,
  Diamond,
} from 'lucide-react'
import { round, graphicTypes, volumeAt, voiceWindows } from '../system/model.js'
import { Tool, labels } from './library.jsx'
// Draw the actual automated level, including fades and every loop, on the music lane.
const MusicLevel = React.memo(function MusicLevel({ clip, project, activity }) {
  const windows = voiceWindows(project, activity)
  const count = Math.min(1600, Math.ceil(clip.duration * 30))
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const gain = volumeAt(
      clip,
      (clip.duration * 30 * i) / count,
      project.mix,
      windows,
    )
    return i + ',' + (28 - 26 * gain)
  }).join(' ')
  return (
    <svg
      aria-label="Music volume across the clip"
      className="music-level"
      preserveAspectRatio="none"
      viewBox={'0 0 ' + count + ' 30'}
    >
      <polygon
        fill="currentColor"
        opacity=".16"
        points={'0,30 ' + points + ' ' + count + ',30'}
      />
      <polyline
        fill="none"
        stroke="currentColor"
        vectorEffect="non-scaling-stroke"
        strokeWidth="1.6"
        points={points}
      />
    </svg>
  )
})
const cache = new Map()
function Wave({ l }) {
  const [data, set] = useState()
  useEffect(() => {
    if (!l.src) return
    if (!cache.has(l.src))
      cache.set(
        l.src,
        (async () => {
          const r = await fetch('/' + l.src)
          if (!r.ok || +r.headers.get('content-length') > 15000000) return
          const ctx = new OfflineAudioContext(1, 1, 12000)
          const b = await ctx.decodeAudioData(await r.arrayBuffer()),
            samples = b.getChannelData(0)
          const n = Math.min(2000, Math.ceil(b.duration * 110)),
            step = Math.ceil(samples.length / n)
          const peaks = Array.from({ length: n }, (_, i) => {
            let h = 0
            for (
              let j = i * step;
              j < Math.min(samples.length, (i + 1) * step);
              j++
            )
              h = Math.max(h, Math.abs(samples[j]))
            return h
          })
          return { peaks, duration: b.duration }
        })().catch(() => null),
      )
    let alive = true
    cache.get(l.src).then((d) => {
      if (alive) set(d)
    })
    return () => {
      alive = false
    }
  }, [l.src])
  if (!data) return null
  const { peaks, duration } = data
  return (
    <svg
      className="wave"
      preserveAspectRatio="none"
      viewBox={[
        (l.offset / duration) * peaks.length,
        -1,
        (l.duration / duration) * peaks.length,
        2,
      ].join(' ')}
    >
      <path
        stroke="currentColor"
        strokeWidth=".85"
        d={peaks.map((v, i) => 'M' + i + ' ' + -v + 'V' + v).join(' ')}
      />
    </svg>
  )
}
const group = (l) =>
  l.type === 'Audio'
    ? l.bus === 'Bed'
      ? 'Music'
      : l.bus || 'Media'
    : graphicTypes.includes(l.type)
      ? 'Graphics'
      : l.type
function arrange(layers) {
  const rows = []
  for (const q of [...layers].reverse()) {
    const key = group(q)
    let row = rows.find(
      (r) =>
        r.key === key &&
        r.items.every(
          (x) =>
            q.start >= x.start + x.duration - 0.001 ||
            q.start + q.duration <= x.start + 0.001,
        ),
    )
    if (!row) {
      row = { key, items: [] }
      rows.push(row)
    }
    row.items.push(q)
  }
  return rows.sort(
    (a, b) =>
      Number(a.items[0].type === 'Audio') - Number(b.items[0].type === 'Audio'),
  )
}
export function Timeline({
  voiceActivity,
  p,
  l,
  time,
  select,
  seek,
  move,
  set,
  player,
  split,
  playing,
}) {
  const [zoom, setZoom] = useState(1),
    tracks = useRef(),
    outer = useRef()
  const rows = useMemo(() => arrange(p.layers), [p.layers])
  const ticks = Math.ceil(zoom * 10)
  const pct = (t) => (t / p.seconds) * 100 + '%'
  function jump(e) {
    const bounds = tracks.current.getBoundingClientRect()
    seek(((e.clientX - bounds.left) * p.seconds) / bounds.width)
  }
  function scrub(e) {
    player.current.pause()
    jump(e)
    window.addEventListener('pointermove', jump)
    window.addEventListener(
      'pointerup',
      () => window.removeEventListener('pointermove', jump),
      { once: true },
    )
  }
  function edit(e, q, edge) {
    select(q.id)
    if (!edge && (time < q.start || time >= q.start + q.duration)) {
      seek(q.start + Math.min(q.duration / 2, 0.42))
    }
    const factor = p.seconds / tracks.current.clientWidth
    move(e, (x) => {
      let delta = round(x * factor)
      let v = {}
      if (edge === 'in') {
        delta = Math.max(
          -q.start,
          q.src ? -q.offset : -Infinity,
          Math.min(delta, q.duration - 1 / 30),
        )
        v = {
          start: q.start + delta,
          duration: q.duration - delta,
          offset: q.src ? q.offset + delta : q.offset,
        }
      } else if (edge === 'out')
        v = { duration: Math.max(1 / 30, q.duration + delta) }
      else
        v = {
          start: Math.max(0, Math.min(p.seconds - 1 / 30, q.start + delta)),
        }
      set({ ...p, layers: p.layers.map((a) => (a === q ? { ...a, ...v } : a)) })
    })
  }
  useEffect(() => {
    if (!playing || zoom === 1) return
    const el = outer.current,
      x = ((el.scrollWidth - 105) * time) / p.seconds
    if (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - 115)
      el.scrollLeft = x
  }, [playing, time, zoom, p.seconds])
  return (
    <footer>
      <nav>
        <button title="Start" onClick={() => seek(0)}>
          <SkipBack size={15} />
        </button>
        <button
          className="play"
          title="Play or pause (Space)"
          onClick={() => player.current.toggle()}
        >
          {playing ? (
            <Pause size={16} />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
        </button>
        <b>
          {time.toFixed(2)} <span>/ {p.seconds.toFixed(2)} s</span>
        </b>
        <button disabled={!l} onClick={split}>
          <Scissors size={15} />
          Split
        </button>
        <small>1080 × 1920 · 30 fps</small>
        <button onClick={() => setZoom(Math.max(1, zoom - 1))} title="Zoom out">
          <ZoomOut size={15} />
        </button>
        {zoom}×
        <button onClick={() => setZoom(Math.min(10, zoom + 1))} title="Zoom in">
          <ZoomIn size={15} />
        </button>
      </nav>
      <div className="timeline" ref={outer}>
        <div className="sheet" style={{ width: zoom * 100 + '%' }}>
          <div className="names">
            <div className="ruler">Tracks</div>
            {rows.map((r, i) => (
              <div className="track-name" key={i}>
                <Tool type={r.items[0].type} size={14} />
                {labels[r.key] || r.key}
              </div>
            ))}
          </div>
          <div
            className="tracks"
            ref={tracks}
            style={{ backgroundSize: 100 / ticks + '% 100%' }}
            onPointerDown={scrub}
          >
            <div className="ruler">
              {Array.from({ length: ticks }, (_, i) => (
                <span key={i}>{+((i * p.seconds) / ticks).toFixed(2)}s</span>
              ))}
            </div>
            {!rows.length && (
              <p className="empty">Add media or a graphic to begin</p>
            )}
            {rows.map((r, i) => (
              <div className="lane" key={i}>
                {r.items.map((q) => (
                  <div
                    role="button"
                    title={q.text + ' · ' + q.start.toFixed(2) + 's'}
                    key={q.id}
                    className={
                      'clip ' +
                      q.type +
                      (q === l ? ' active' : '') +
                      (q.hidden ? ' muted' : '')
                    }
                    style={{ left: pct(q.start), width: pct(q.duration) }}
                    onPointerDown={(e) => edit(e, q)}
                  >
                    {q.type === 'Audio' &&
                      (q.bus === 'Bed' ? (
                        <MusicLevel
                          clip={q}
                          project={p}
                          activity={voiceActivity}
                        />
                      ) : (
                        <Wave l={q} />
                      ))}
                    <span>{q.text || q.type}</span>
                    {q.keys.map((k) => (
                      <Diamond
                        key={k.t}
                        size={9}
                        fill="white"
                        style={{
                          position: 'absolute',
                          left: (k.t / q.duration) * 100 + '%',
                          bottom: 2,
                        }}
                      />
                    ))}
                    <i
                      className="handle"
                      onPointerDown={(e) => edit(e, q, 'in')}
                    />
                    <i
                      className="handle right"
                      onPointerDown={(e) => edit(e, q, 'out')}
                    />
                  </div>
                ))}
              </div>
            ))}
            <div className="needle" style={{ left: pct(time) }} />
          </div>
        </div>
      </div>
    </footer>
  )
}
