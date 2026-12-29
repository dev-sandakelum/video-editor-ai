import {mediaUrl} from './media.js'
import React from 'react'
import { Img } from 'remotion'
import {
  ArrowUpRight,
  Heart,
  MapPin,
  Plane,
  Check,
  ChevronRight,
  Camera,
  Map,
  Compass,
  Menu,
  Plus,
} from 'lucide-react'
import { light, dark } from './spatial.jsx'
import { ramp } from './product-motion.js'
export const fill = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
}
const row = { display: 'flex', alignItems: 'center', gap: 14 }
export function Mark({ color = '#fff', size = 75, art }) {
  return art ? (
    <Img
      src={mediaUrl(art)}
      style={{ width: size, height: size, objectFit: 'contain' }}
    />
  ) : (
    <svg
      style={{ display: 'block', flexShrink: 0 }}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill={color}
    >
      <path d="M8 76 39 20Q49 3 59 19L79 53Q57 41 42 56L23 79Q12 90 8 76Z" />
      <path d="M37 82 55 63Q67 50 81 63L94 82Q65 70 37 82Z" />
      <circle cx="81" cy="25" r="10" />
    </svg>
  )
}
// Original vector panorama, shared across portrait, landscape and card faces.
export function Coast({ s = 0, warm = false }) {
  return (
    <svg
      viewBox="0 0 700 440"
      preserveAspectRatio="xMidYMid slice"
      style={fill}
    >
      <rect width="700" height="440" fill={warm ? '#ffc49b' : '#8adfff'} />
      <circle cx={435 + s * 30} cy={151 - 30 * s} r="73" fill="#fff5b3" />
      <g fill="#fff" opacity=".6" transform={'translate(' + s * 100 + ' 0)'}>
        <path d="M24 120q10-24 38-21 21-49 61-13 26-1 38 17 35 0 45 17Z" />
        <path d="M385 79q16-16 43-16 12-31 49-9 33-5 48 25Z" />
      </g>
      <path
        d="M0 229 113 137 148 155 226 100 365 211 395 221 489 184 551 208 700 111V300H0Z"
        fill={warm ? '#ce8ab9' : '#64bbec'}
      />
      <path
        d="M0 214 94 137 188 206 239 164 357 252 434 250 562 176 612 207 700 139V290H0Z"
        fill={warm ? '#9867bd' : '#3e90dd'}
      />
      <path d="M0 245H700V440H0Z" fill={warm ? '#6852b9' : '#145fbe'} />
      <path
        d="M0 275Q130 290 280 278T700 275V440H0"
        fill={warm ? '#8d61cb' : '#188dd0'}
      />
      <path
        d="M0 330Q154 307 357 331T700 310V440H0Z"
        fill={warm ? '#b37bdd' : '#2abfda'}
      />
      <path
        d="M0 355Q203 424 375 378T700 397V440H0Z"
        fill={warm ? '#e28dd0' : '#75e5e6'}
      />
      <g fill="#fff1ae" opacity=".83">
        {Array.from({ length: 10 }, (_, i) => (
          <rect
            key={i}
            x={392 + ((i * 53) % 65) + 6 * Math.sin(s * 6 + i)}
            y={250 + 10 * i}
            width={86 - i * 6}
            height="3.5"
            rx="2"
          />
        ))}
      </g>
      <path
        d="M700 170 623 193 596 246 532 259 515 273 700 272Z"
        fill="#25447d"
      />
      <g transform={'translate(' + (331 + 93 * s) + ' 0)'}>
        <path d="M-32 320H42L25 334H-18Z" fill="#14397a" />
        <path d="M0 310V239L-34 310Z" fill="#fff" />
        <path d="M7 310V268L35 310Z" fill="#ffd663" />
        <path
          d="M-63 340H32M-23 347H60"
          stroke="white"
          strokeWidth="3"
          opacity=".7"
        />
      </g>
      <path
        d="M0 111 44 130 112 211 193 230 260 304 287 318 122 338 0 322Z"
        fill="#194585"
      />
      <path
        d="M0 118 44 130 112 211 193 220 260 304 195 274 104 291 0 241Z"
        fill="#3a9c94"
      />
      {[
        [69, 139],
        [118, 176],
        [167, 208],
        [36, 201],
        [87, 227],
        [144, 232],
        [210, 254],
      ].map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
          <rect
            width="43"
            height="53"
            fill={['#fff1d5', '#ffc564', '#ff997a'][i % 3]}
          />
          <path d="M-4 0 20-16 47 0Z" fill="#d14c54" />
          <path d="M0 0H13V53H0Z" fill="#932f562f" />
          <path
            d="M20 8V19M32 8V19M25 32V53"
            stroke="#2b4f83"
            strokeWidth="6"
          />
        </g>
      ))}
      <g fill="#094974">
        {[55, 81, 133, 240].map((x, i) => (
          <ellipse key={x} cx={x} cy={186 + i * 36} rx="10" ry={68 - i * 5} />
        ))}
      </g>
      <path d="M0 251Q101 247 162 307T257 371L313 440H0Z" fill="#143269" />
      <path
        d="M0 254Q77 228 129 280L40 287 146 329Q85 326 0 352Z"
        fill="#168780"
      />
      <g
        stroke="#143269"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        transform={'translate(' + -s * 58 + ' ' + s * 16 + ')'}
      >
        <path d="M310 83q13-1 21 11 4-13 16-16M358 64q10 0 14 9 4-10 13-12" />
      </g>
    </svg>
  )
}
function Label({ children, style = {} }) {
  return (
    <div
      style={{
        fontWeight: 800,
        letterSpacing: '-.045em',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        ...style,
      }}
    >
      {children}
    </div>
  )
}
export function Page({ l, s, portrait = false, wide = false, mini = false }) {
  const [brand, title, cta] = l.text.split('\n'),
    c = l.color
  const image =
    (portrait ? l.satellites?.[1] : wide ? l.satellites?.[2] : null) || l.art
  if (image) return <Img style={fill} src={mediaUrl(image)} />
  if (wide)
    return (
      <>
        <Coast s={s} />
        <div
          style={{
            ...fill,
            background: 'linear-gradient(transparent 54%,#0c185ec9)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 48,
            bottom: 36,
            color: 'white',
            ...row,
            fontSize: 52,
            letterSpacing: -2,
            fontWeight: 800,
          }}
        >
          <Mark size={68} />
          {title}
        </div>
      </>
    )
  const big = portrait ? 42 : 50
  const reveal = ramp(s, 0, 0.24)
  return (
    <div
      style={{
        ...fill,
        background: '#f8fbff',
        padding: portrait ? '54px 24px 18px' : '18px 26px',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          ...row,
          height: portrait ? 77 : 64,
          justifyContent: 'space-between',
        }}
      >
        <div style={{ ...row, gap: 6, color: c }}>
          <Mark art={l.satellites?.[0]} color={c} size={portrait ? 54 : 52} />
          <Label style={{ fontSize: portrait ? 39 : 36 }}>{brand}</Label>
        </div>
        {!portrait && (
          <div
            style={{
              ...row,
              gap: 31,
              fontSize: 18,
              fontWeight: 700,
              color: '#4f5f81',
            }}
          >
            Explore <span>My trips</span>
            <span>Saved</span>
          </div>
        )}
        <Menu size={31} strokeWidth={2.8} />
      </div>
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 28,
          height: portrait ? 355 : 263,
          margin: '14px 0 19px',
        }}
      >
        <Coast s={s} />
        <div
          style={{
            ...fill,
            background: 'linear-gradient(transparent 35%,#142460bc)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            left: 24,
            right: 24,
            color: 'white',
            transform: 'translateY(' + (1 - reveal) * 26 + 'px)',
          }}
        >
          <div
            style={{
              ...row,
              gap: 6,
              letterSpacing: 4,
              fontSize: 15,
              fontWeight: 800,
            }}
          >
            <MapPin size={21} /> ITALY
          </div>
          <Label style={{ fontSize: big }}>{title}</Label>
        </div>
        <div
          style={{
            ...row,
            justifyContent: 'center',
            position: 'absolute',
            right: 21,
            top: 20,
            width: 50,
            height: 50,
            background: '#ffffffec',
            borderRadius: '50%',
          }}
        >
          <Heart size={26} color="#f6567f" fill="#f6567f" />
        </div>
      </div>
      {portrait && (
        <>
          <Label style={{ fontSize: 31, margin: '24px 0 19px' }}>
            Your itinerary
          </Label>
          {['Flight to Naples', 'Sunset cruise'].map((v, i) => (
            <div
              key={v}
              style={{
                ...row,
                marginBottom: 17,
                background: '#eaf2ff',
                padding: 13,
                borderRadius: 22,
                fontSize: 23,
                fontWeight: 700,
              }}
            >
              <div
                style={{
                  display: 'grid',
                  placeItems: 'center',
                  background: 'white',
                  height: 48,
                  width: 48,
                  borderRadius: 16,
                  color: c,
                }}
              >
                {i ? <Camera size={29} /> : <Plane size={29} />}
              </div>
              {v}
              <ChevronRight size={26} style={{ marginLeft: 'auto' }} />
            </div>
          ))}
        </>
      )}
      <div style={{ ...row, marginTop: portrait ? 28 : 0 }}>
        {!portrait && (
          <>
            <div
              style={{
                display: 'grid',
                placeItems: 'center',
                background: light(c, 85),
                width: 65,
                height: 65,
                borderRadius: 20,
                color: c,
              }}
            >
              <Compass size={39} />
            </div>
            <div style={{ flex: 1, fontSize: 25, fontWeight: 800 }}>
              Weekend in Italy
              <div style={{ fontSize: 17, color: '#73809c', marginTop: 6 }}>
                3 days · 2 nights
              </div>
            </div>
          </>
        )}
        <div
          style={{
            ...row,
            justifyContent: 'center',
            width: portrait ? '100%' : 240,
            height: portrait ? 79 : 70,
            background: c,
            color: '#fff',
            borderRadius: 60,
            fontWeight: 750,
            fontSize: portrait ? 28 : 25,
          }}
        >
          {cta}
          <ArrowUpRight size={30} />
        </div>
      </div>
      {portrait && !mini && (
        <div
          style={{
            ...row,
            justifyContent: 'space-around',
            marginTop: 35,
            color: c,
          }}
        >
          <Compass size={36} />
          <Map size={36} />
          <Heart size={36} />
        </div>
      )}
    </div>
  )
}
export function Tile({ l, s }) {
  const c = l.color,
    [title, subtitle] = l.text.split('\n')
  if (l.art) return <Img src={mediaUrl(l.art)} style={fill} />
  if (l.face === 'Photo')
    return (
      <>
        <Coast s={s} warm />
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            left: 15,
            ...row,
            background: 'white',
            borderRadius: 40,
            padding: '10px 19px',
            fontSize: 23,
            fontWeight: 800,
          }}
        >
          <Camera size={25} color={c} />
          {title}
        </div>
      </>
    )
  if (l.face === 'Button')
    return (
      <div
        style={{
          ...row,
          height: '100%',
          justifyContent: 'center',
          color: 'white',
          fontSize: 37,
          fontWeight: 800,
          letterSpacing: -1,
        }}
      >
        {title}
        <ArrowUpRight size={40} />
      </div>
    )
  if (l.face === 'Message')
    return (
      <div style={{ ...row, height: '100%', padding: '0 26px' }}>
        <div
          style={{
            background: light(c, 80),
            width: 68,
            height: 68,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            color: c,
          }}
        >
          <Check strokeWidth={3.6} size={40} />
        </div>
        <div>
          <Label style={{ fontSize: 32 }}>{title}</Label>
          <div style={{ marginTop: 7, fontSize: 22, color: dark(c, 45) }}>
            {subtitle}
          </div>
        </div>
      </div>
    )
  return (
    <div style={{ padding: 25, color: '#fff' }}>
      <div style={{ ...row, fontSize: 21, fontWeight: 700 }}>
        <Plane size={31} fill="white" />
        {subtitle}
        <Plus size={28} style={{ marginLeft: 'auto' }} />
      </div>
      <Label style={{ fontSize: 47, margin: '10px 0 17px' }}>{title}</Label>
      <div
        style={{
          height: 29,
          background:
            'repeating-linear-gradient(90deg,#fff 0 4px,transparent 4px 8px,#fff 8px 11px,transparent 11px 15px,#fff 15px 22px,transparent 22px 31px)',
        }}
      />
    </div>
  )
}
