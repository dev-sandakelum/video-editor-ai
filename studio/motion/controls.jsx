import {mediaUrl} from './media.js'
import React from 'react'
import {
  Mic,
  VideoOff,
  MessageCircle,
  MonitorUp,
  LayoutGrid,
  PhoneOff,
  AudioLines,
  Music,
  House,
  Aperture,
  Compass,
  Signal,
  Settings,
  Headphones,
  Smile,
  Radio,
  Camera,
} from 'lucide-react'
import { Img } from 'remotion'

const glyphs = {
  Mic,
  VideoOff,
  MessageCircle,
  MonitorUp,
  LayoutGrid,
  PhoneOff,
  AudioLines,
  Music,
  House,
  Aperture,
  Compass,
  Signal,
  Settings,
  Headphones,
  Smile,
  Radio,
  Camera,
}

function Cursor({ glyph, color }) {
  const arrow = glyph === 'Arrow'
  return (
    <svg
      viewBox="0 0 64 64"
      width="100%"
      height="100%"
      style={{ overflow: 'visible', filter: 'drop-shadow(0 3px 3px #0004)' }}
    >
      {arrow ? (
        <path
          d="M32 32 L35 86 L48 73 L58 94 L69 89 L59 68 L78 67 Z"
          fill={color}
          stroke="white"
          strokeWidth={3}
          strokeLinejoin="round"
        />
      ) : (
        <g transform={glyph === 'Vertical' ? 'rotate(90 32 32)' : undefined}>
          {[
            ['white', 11],
            [color, 6],
          ].map(([stroke, w]) => (
            <path
              key={w}
              d="M5 32 H59 M17 19 L5 32 L17 45 M47 19 L59 32 L47 45"
              fill="none"
              stroke={stroke}
              strokeWidth={w}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>
      )}
    </svg>
  )
}
export function Control({ l, p }) {
  const Icon = glyphs[l.glyph]
  const face = (active) => {
    const color = active ? l.accent : l.color
    if (!Icon) return <Cursor glyph={l.glyph} color={color} />
    if (active && l.glyph === 'Aperture')
      return (
        <svg width="100%" height="100%" viewBox="0 0 64 64">
          {[
            '#ffb722',
            '#ff6432',
            '#f53969',
            '#b64dee',
            '#538fff',
            '#28c8ff',
            '#21cc99',
            '#9cd333',
          ].map((fill, i) => (
            <rect
              key={fill}
              x="23"
              y="1"
              width="18"
              height="29"
              rx="9"
              fill={fill}
              opacity=".92"
              transform={'rotate(' + 45 * i + ' 32 32)'}
            />
          ))}
          <circle cx="32" cy="32" r="6" fill="#fff" />
        </svg>
      )
    return <Icon width="100%" height="100%" strokeWidth={2.35} color={color} />
  }
  return (
    <div style={{ position: 'relative', aspectRatio: '1' }}>
      {[false, true].map((active) => (
        <div
          key={String(active)}
          style={{
            position: 'absolute',
            inset: 0,
            opacity: active ? p.hot : 1 - p.hot,
          }}
        >
          {face(active)}
        </div>
      ))}
    </div>
  )
}
export function Tile({ l, p }) {
  return (
    <div
      style={{
        height: p.height,
        overflow: 'hidden',
        borderRadius: p.radius,
        position: 'relative',
      }}
    >
      {l.art && (
        <Img
          src={mediaUrl(l.art)}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: l.panX + '% ' + l.panY + '%',
          }}
        />
      )}
      {l.shade > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(transparent 40%,#050411)',
            opacity: l.shade,
          }}
        />
      )}
    </div>
  )
}
