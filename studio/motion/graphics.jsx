import {mediaUrl} from './media.js'
import React from 'react'
import { Img } from 'remotion'
import {
  Server,
  Database,
  LockKeyhole,
  Cloud,
  CodeXml,
  MessagesSquare,
  Bolt,
  Clock,
  ShieldCheck,
  MapPin,
  FileText,
  Package,
  Globe,
  ChartNoAxesColumn,
  Mail,
  ShoppingBag,
  Check,
  ArrowUp,
  Network,
  Layers,
  Image as Picture,
  UserRound,
  Search,
  Settings,
  Box,
  Route,
} from 'lucide-react'

export const icons = {
  Server,
  Database,
  Lock: LockKeyhole,
  Cloud,
  Code: CodeXml,
  Chat: MessagesSquare,
  Bolt,
  Clock,
  Shield: ShieldCheck,
  Pin: MapPin,
  File: FileText,
  Parcel: Package,
  Globe,
  Chart: ChartNoAxesColumn,
  Mail,
  Bag: ShoppingBag,
  Check,
  Network,
  Layers,
  Photo: Picture,
  User: UserRound,
  Search,
  Settings,
  Box,
  Route,
}
const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => 1 - (1 - clamp(x)) ** 3
const shadow = '0 18px 45px #16225b20,0 3px 8px #1320560a'
const ink = '#14182c',
  paper = '#fff'
const center = { display: 'grid', placeItems: 'center' }
const card = {
  background: paper,
  border: '2px solid #ebedf5',
  borderRadius: 38,
  boxShadow: shadow,
}
const pin = (x, y) => ({
  position: 'absolute',
  left: x,
  top: y,
  transform: 'translate(-50%,-50%)',
})
export function Glyph({ name, size, color, src }) {
  const Icon = icons[name] || Server
  return src ? (
    <Img
      src={mediaUrl(src)}
      style={{
        height: size,
        width: size,
        objectFit: 'contain',
        borderRadius: '18%',
      }}
    />
  ) : (
    <Icon size={size} color={color} strokeWidth={1.8} />
  )
}
function Badge({ l, d, primary = false, index = 0 }) {
  return (
    <div
      style={{
        ...center,
        width: d,
        height: d,
        borderRadius: '50%',
        background: primary
          ? 'linear-gradient(145deg,' + l.color + ',#0a145b)'
          : paper,
        boxShadow: shadow,
      }}
    >
      <Glyph
        src={primary ? l.art : l.satellites?.[index]}
        name={primary ? l.icon : Object.keys(icons)[(index + 1) % 24]}
        size={d * 0.54}
        color={
          primary
            ? paper
            : [l.color, '#009475', '#ee6f44', '#684ceb'][index % 4]
        }
      />
    </div>
  )
}
function Orbit({ l, t }) {
  const nodes = l.text.split('\n').filter(Boolean).slice(0, 10)
  return (
    <>
      <svg width="1000" height="860" style={{ position: 'absolute', inset: 0 }}>
        <ellipse
          cx="500"
          cy="430"
          rx="382"
          ry="265"
          stroke={l.color}
          strokeOpacity=".28"
          strokeWidth="2"
          strokeDasharray="7 10"
          fill="none"
        />
      </svg>
      <div style={pin(500, 430)}>
        <Badge l={l} d={310} primary />
      </div>
      {nodes.map((label, i) => {
        const a = 6.283 * (i / nodes.length + t * l.speed * 0.065),
          z = Math.sin(a),
          k = ease((t - i * 0.06) * 3)
        return (
          <div
            key={i}
            style={{
              ...pin(500 + 382 * Math.cos(a), 430 + 265 * z),
              scale: undefined,
              transform:
                'translate(-50%,-50%) scale(' + k * (0.93 + 0.14 * z) + ')',
              ...center,
            }}
          >
            <Badge l={l} d={140} index={i} />
            <div
              style={{
                fontSize: 31,
                whiteSpace: 'nowrap',
                color: ink,
                marginTop: 12,
              }}
            >
              {label}
            </div>
          </div>
        )
      })}
    </>
  )
}
function Documents({ l, t }) {
  const phase = t * l.speed,
    open = ease((phase - 1.12) / 0.75),
    cloud = ease((phase - 2.65) / 0.78)
  return (
    <>
      {Array.from({ length: 3 }, (_, i) => (
        <div
          key={i}
          style={{
            ...card,
            ...pin(500 + (i - 1) * 62, 410 + i * 17),
            width: 477,
            height: 612,
            padding: 55,
            opacity: 1 - open,
            transform:
              'translate(-50%,-50%) rotate(' +
              ((i - 1) * 10 - 3) +
              'deg) scale(' +
              (1 - open * 0.33) +
              ')',
          }}
        >
          <FileText color={l.color} size={66} />
          <div
            style={{ fontSize: 42, textAlign: 'left', margin: '24px 0 40px' }}
          >
            {l.text}
          </div>
          {Array.from({ length: 7 }, (_, j) => (
            <div
              key={j}
              style={{
                background: j === 2 ? l.color : '#e0e4ed',
                width: [95, 86, 54, 100, 77, 90, 48][j] + '%',
                height: 15,
                borderRadius: 20,
                marginBottom: 23,
              }}
            />
          ))}
        </div>
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <div
          key={i}
          style={{
            ...card,
            ...pin(
              500 + open * ((i % 3) - 1) * 306,
              430 + open * (Math.floor(i / 3) - 1) * 194,
            ),
            width: 274,
            height: 146,
            borderRadius: 24,
            padding: 28,
            opacity: open * (1 - cloud),
          }}
        >
          {[0, 1, 2].map((j) => (
            <div
              key={j}
              style={{
                width: [82, 100, 60][j] + '%',
                height: 10,
                borderRadius: 6,
                background: i === 4 && j === 0 ? l.color : '#dfe3ec',
                marginBottom: 18,
              }}
            />
          ))}
        </div>
      ))}
      {cloud > 0 && (
        <svg
          width="1000"
          height="860"
          style={{ position: 'absolute', inset: 0 }}
        >
          {Array.from({ length: 88 }, (_, i) => {
            const h = (i + 0.5) / 44 - 1,
              a = i * 2.4 + phase * 1.6,
              r = Math.sqrt(1 - h * h),
              z = 0.5 + 0.5 * Math.sin(a) * r
            return (
              <circle
                key={i}
                cx={500 + Math.cos(a) * r * 337 * cloud}
                cy={430 + h * 337 * cloud}
                r={5 + z * 9}
                fill={l.color}
                opacity={cloud * (0.24 + 0.76 * z)}
              />
            )
          })}
        </svg>
      )}
    </>
  )
}
function Router({ l, t }) {
  const labels = l.text.split('\n').slice(0, 3),
    cycle = t * l.speed
  return (
    <>
      <svg width="1000" height="860" style={{ position: 'absolute', inset: 0 }}>
        {labels.map((_, i) => {
          const y = 145 + i * 285,
            progress = (cycle * 0.75) % 1,
            active = Math.floor(cycle * 0.75) % labels.length === i
          return (
            <g key={i}>
              <path
                d={'M180 430 C 400 430 334 ' + y + ' 560 ' + y}
                fill="none"
                stroke={l.color}
                strokeWidth={active ? 6 : 4}
                opacity={active ? 1 : 0.22}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - ease(t * 2 - i * 0.1)}
              />
              {active &&
                [0, 0.13, 0.26].map((delay) => {
                  const u = clamp(progress - delay),
                    v = 1 - u
                  return (
                    <circle
                      key={delay}
                      cx={
                        180 * v ** 3 +
                        1200 * v * v * u +
                        1002 * v * u * u +
                        560 * u ** 3
                      }
                      cy={430 * v * v * (1 + 2 * u) + y * u * u * (3 - 2 * u)}
                      r="15"
                      fill={l.color}
                    />
                  )
                })}
            </g>
          )
        })}
      </svg>
      <div style={pin(180, 430)}>
        <Badge l={l} d={190} primary />
      </div>
      {labels.map((label, i) => {
        const active = Math.floor(cycle * 0.75) % labels.length === i
        return (
          <div
            key={i}
            style={{
              ...card,
              ...pin(760, 145 + i * 285),
              width: 420,
              height: 195,
              display: 'flex',
              alignItems: 'center',
              gap: 23,
              padding: 26,
              border: '4px solid ' + (active ? l.color : '#e8ebf2'),
              fontSize: 37,
              color: ink,
              textAlign: 'left',
              opacity: active ? 1 : 0.8,
            }}
          >
            <div
              style={{
                ...center,
                borderRadius: 80,
                width: 90,
                height: 90,
                flexShrink: 0,
                background: active ? l.color : '#eef0ff',
              }}
            >
              <Glyph
                name={['Database', 'Bolt', 'Layers'][i]}
                size={46}
                color={active ? paper : l.color}
              />
            </div>
            {label}
          </div>
        )
      })}
    </>
  )
}

function Chat({ l, t }) {
  const [name, ...messages] = l.text.split('\n'),
    progress = (t * l.speed) / 1.85
  const i = Math.floor(progress),
    u = progress - i
  const compose = messages[i]?.startsWith('>'),
    active = messages[i]?.slice(1).trim() || ''
  const count = i + (compose ? u > 0.66 : u > 0.22)
  return (
    <div
      style={{
        ...card,
        position: 'absolute',
        inset: '14px 30px',
        padding: 34,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        color: ink,
        fontSize: 36,
        textAlign: 'left',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          borderBottom: '2px solid #eceef4',
          paddingBottom: 25,
        }}
      >
        <Badge l={l} d={98} primary />
        <div>
          {name}
          <div style={{ fontSize: 25, color: '#17865b', marginTop: 4 }}>
            ● Online
          </div>
        </div>
      </div>
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          gap: 14,
        }}
      >
        {messages.slice(0, count).map((msg, j) => {
          const mine = msg.startsWith('>'),
            v = progress - j - (mine ? 0.66 : 0.22),
            k = ease(v * 6)
          return (
            <div
              key={j}
              style={{
                background: mine ? l.color : '#f0f1f5',
                color: mine ? paper : ink,
                alignSelf: mine ? 'flex-end' : 'flex-start',
                borderRadius: mine
                  ? '26px 26px 5px 26px'
                  : '26px 26px 26px 5px',
                maxWidth: '83%',
                fontWeight: 500,
                padding: '19px 27px',
                transform: 'translateY(' + (1 - k) * 46 + 'px)',
                opacity: k,
              }}
            >
              {msg.replace(/^>\s*/, '')}
            </div>
          )
        })}
        {i < messages.length && !compose && u < 0.22 && (
          <div style={{ color: '#a3a9bf' }}>● ● ●</div>
        )}
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <div
          style={{
            borderRadius: 50,
            background: '#f2f3f6',
            flex: 1,
            minWidth: 0,
            padding: '20px 27px',
            fontSize: 32,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            color: compose ? ink : '#989daf',
          }}
        >
          {compose && u < 0.66
            ? active
                .slice(0, Math.ceil((u * active.length) / 0.62))
                .slice(-28) + '│'
            : 'Message…'}
        </div>
        <div
          style={{
            ...center,
            background: compose ? l.color : '#d5d8df',
            color: paper,
            borderRadius: 50,
            width: 83,
            height: 83,
          }}
        >
          <ArrowUp size={40} />
        </div>
      </div>
    </div>
  )
}
function Delivery({ l }) {
  const [title, label, button] = l.text.split('\n')
  return (
    <div
      style={{
        ...card,
        position: 'absolute',
        inset: 17,
        color: ink,
        padding: '42px 40px',
        textAlign: 'left',
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: 16,
          alignItems: 'center',
          fontSize: 31,
          color: '#737782',
        }}
      >
        <Package size={40} color={l.color} />
        {title}
      </div>
      <div
        style={{ fontSize: 46, width: 390, marginTop: 26, lineHeight: 1.15 }}
      >
        {label}
      </div>
      <div
        style={{
          position: 'absolute',
          right: 35,
          top: 35,
          width: 233,
          height: 232,
          borderRadius: 32,
          overflow: 'hidden',
        }}
      >
        {l.art ? (
          <Img
            src={mediaUrl(l.art)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <>
            <svg viewBox="0 0 233 232" width="233" height="232">
              <rect width="233" height="232" fill="#e5eaf1" />
              <path d="M0 130L140 160L106 245H0Z" fill="#cae6dc" />
              <path
                d="M-15 60L254 122 M20 -10L68 270 M160 -10L105 248 M-16 215L244 137 M-12 135L209 18"
                stroke="white"
                strokeWidth="13"
              />
              <path
                d="M4 66L40 76L61 190L170 158L184 126"
                stroke={l.color}
                strokeWidth="6"
                fill="none"
                strokeDasharray="9 6"
              />
            </svg>
            <MapPin
              size={75}
              fill="#fa4d40"
              color="white"
              style={{ position: 'absolute', left: 146, top: 58 }}
            />
          </>
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 36,
          left: 36,
          right: 36,
          borderRadius: 48,
          background: l.color,
          color: paper,
          padding: 18,
          textAlign: 'center',
          fontSize: 36,
        }}
      >
        {button}
      </div>
    </div>
  )
}
function Storm({ l, t }) {
  return Array.from({ length: l.count || 32 }, (_, i) => {
    const x = (i * 643 + 46 + (i % 4) * 33) % 1040,
      y = (i * 397 + i * i * 17 + 64) % 812,
      k = ease((t * l.speed - i * 0.074) * 5)
    return (
      <div
        key={i}
        style={{
          ...pin(x, y),
          padding: '14px 22px',
          borderRadius: '18px 18px 4px 18px',
          color: paper,
          background: l.color,
          fontSize: 29,
          boxShadow: shadow,
          whiteSpace: 'nowrap',
          transform:
            'translate(-50%,-50%) scale(' +
            k * (0.62 + ((i * 19) % 51) / 100) +
            ') rotate(' +
            ((i % 7) - 3) * 1.8 +
            'deg)',
        }}
      >
        {l.text}
      </div>
    )
  })
}
function Catalog({ l, t }) {
  const [title, ...rows] = l.text.split('\n')
  return (
    <div style={{ ...card, position: 'absolute', inset: 34, padding: 35 }}>
      <div
        style={{ display: 'flex', gap: 22, alignItems: 'center', fontSize: 42 }}
      >
        <ShoppingBag size={51} color={l.color} />
        {title}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3,1fr)',
          gap: 19,
          marginTop: 40,
        }}
      >
        {rows.slice(0, 6).map((row, i) => {
          const [label, price = ''] = row.split('|').map((s) => s.trim())
          const value = parseFloat(price.replace(/[^\d.]/g, '')),
            offer = clamp((t * l.speed - 1.35 - i * 0.12) * 2)
          const custom = l.satellites?.[i]
          const amount =
            offer && l.discount && Number.isFinite(value)
              ? price.replace(
                  /[\d.]+/,
                  (value * (1 - (offer * l.discount) / 100)).toFixed(2),
                )
              : price
          return (
            <div
              key={i}
              style={{
                border: '3px solid #e8eaf3',
                borderRadius: 26,
                display: 'grid',
                justifyItems: 'center',
                padding: 17,
                transform: 'scale(' + ease((t * l.speed - 0.07 * i) * 3) + ')',
              }}
            >
              <div
                style={{
                  width: 230,
                  height: 166,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <Img
                  src={mediaUrl(custom || 'nova-catalog.png')}
                  style={
                    custom
                      ? { width: '100%', height: '100%', objectFit: 'contain' }
                      : {
                          position: 'absolute',
                          width: 690,
                          left: -230 * (i % 3),
                          top: -32 - 230 * Math.floor(i / 3),
                        }
                  }
                />
              </div>
              <div style={{ fontSize: 29, color: '#6a7085' }}>{label}</div>
              <div
                style={{
                  fontSize: 39,
                  fontWeight: 700,
                  color: offer && l.discount ? l.color : ink,
                }}
              >
                {amount}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
export const drawings = {
  Orbit,
  Documents,
  Router,
  Chat,
  Delivery,
  Storm,
  Catalog,
}
export function Drawing({ l, t }) {
  const Graphic = drawings[l.type]
  const w = l.type === 'Chat' || l.type === 'Delivery' ? 760 : 1000
  const h = l.type === 'Chat' ? 978 : l.type === 'Delivery' ? 430 : 860
  return (
    <div style={{ height: (h * l.width) / w, color: ink }}>
      <div
        style={{
          position: 'relative',
          width: w,
          height: h,
          transformOrigin: 'top left',
          transform: 'scale(' + l.width / w + ')',
          whiteSpace: 'normal',
        }}
      >
        <Graphic l={l} t={t} />
      </div>
    </div>
  )
}
export function Counter({ l, t }) {
  const u = clamp((t * l.speed) / l.duration),
    value = Math.round(l.from + (l.to - l.from) * u * u * (3 - 2 * u))
  if (!l.text)
    return (
      <div style={{ fontVariantNumeric: 'tabular-nums' }}>
        {l.prefix}
        {value.toLocaleString('en-US')}
        {l.suffix}
      </div>
    )
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontVariantNumeric: 'tabular-nums',
        gap: 10,
      }}
    >
      <div style={{ fontSize: l.size * 0.5, color: '#626677' }}>{l.text}</div>
      <div>
        {l.prefix}
        {value.toLocaleString('en-US')}
        {l.suffix}
      </div>
    </div>
  )
}
