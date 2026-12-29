import React from 'react'
import { MapPin, Navigation, Plane, Search, Map, Camera } from 'lucide-react'
import { Stage, Group, Face, Solid, light, dark } from './spatial.jsx'
import { Mark, Page, Tile, Coast, fill } from './product-art.jsx'
import { productMotion, ramp, progress } from './product-motion.js'
import { Room } from './room.jsx'
const centered = { display: 'grid', placeItems: 'center' }
function ButtonShadow({ w, h, z = -36 }) {
  return (
    <Face
      w={w * 0.95}
      h={h * 0.91}
      y={25}
      z={z}
      r={38}
      paint="#10115030"
      style={{ filter: 'blur(19px)' }}
    />
  )
}
function Light({ s }) {
  return (
    <div
      style={{
        ...fill,
        pointerEvents: 'none',
        background:
          'linear-gradient(116deg,transparent ' +
          (-70 + 200 * s) +
          '%,#ffffff42 ' +
          (-30 + 200 * s) +
          '%,transparent ' +
          (-6 + 200 * s) +
          '%)',
      }}
    />
  )
}
export function Phone({ l, m, wide = false }) {
  const c = l.color
  return (
    <>
      <Solid
        w={444}
        h={900}
        d={42}
        r={71}
        color={c}
        facets={9}
        back={
          <div style={{ ...fill, ...centered }}>
            <Mark color="#ffffffd4" size={141} art={l.satellites?.[0]} />
            <Face
              w={167}
              h={169}
              x={-102}
              y={-332}
              r={47}
              paint={light(c, 30)}
              style={{
                boxShadow: '2px 7px 12px #2f104348,inset 2px 2px 3px #fff9',
              }}
            >
              {[
                [41, 40],
                [121, 83],
                [41, 124],
              ].map(([x, y]) => (
                <div
                  key={y}
                  style={{
                    position: 'absolute',
                    left: x - 34,
                    top: y - 34,
                    borderRadius: '50%',
                    width: 70,
                    height: 70,
                    background:
                      'radial-gradient(circle at 41% 39%,#aedfff 0%,#203165 9%,#091433 18%,#36407b 26%,#040627 42%,#202a46 55%,#9998b6 58%,#ffffffe3 70%)',
                  }}
                />
              ))}
            </Face>
          </div>
        }
      >
        <Face w={414} h={870} r={57} style={{ overflow: 'hidden' }}>
          {wide ? (
            <Group roll={90}>
              <Face w={870} h={414}>
                <Page l={l} s={m.s} wide />
              </Face>
            </Group>
          ) : (
            <Page l={l} s={m.s} portrait />
          )}
          <Face w={111} h={28} y={-405} r={40} paint={dark(c, 76)} />
          <Face w={8} h={8} x={37} y={-405} r={20} paint="#aaaaed" />
          <Face w={142} h={8} y={413} r={40} paint="#14204955" />
          <Light s={m.s} />
        </Face>
      </Solid>
      {[-1, 1].map((n) => (
        <Group key={n} x={n * 224} z={-21} yaw={n * 90} y={n * 54 - 140}>
          <Face
            w={17}
            h={110}
            r={9}
            paint={dark(c, 28)}
            style={{ boxShadow: 'inset 2px 2px 4px #fff8' }}
          />
        </Group>
      ))}
      <Group pitch={-90} y={451} z={-21}>
        <Face w={88} h={16} r={14} paint={dark(c, 67)} />
      </Group>
    </>
  )
}
function Display({ l, m, gallery }) {
  const { s } = m
  const c = l.color
  const flip = ramp(s, 0.39, 0.65)
  return (
    <>
      <Solid
        w={836}
        h={gallery ? 596 : 520}
        d={36}
        r={52}
        color={gallery ? '#76b9ff' : light(c, 24)}
      >
        <div style={{ ...fill, ...centered }}>
          <Mark size={165} />
        </div>
      </Solid>
      <Face
        w={796}
        h={gallery ? 556 : 480}
        r={36}
        z={1}
        paint={'#fff'}
        style={{ overflow: 'hidden' }}
      >
        {gallery && !l.art ? (
          <div style={{ ...fill, background: '#edf5ff', padding: 23 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {['#fa649a', '#ffb04e', '#6adcaf'].map((x) => (
                <div
                  key={x}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: x,
                  }}
                />
              ))}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 23,
                  marginLeft: 13,
                  background: 'white',
                  height: 56,
                  paddingLeft: 19,
                  borderRadius: 32,
                  width: '100%',
                  fontSize: 22,
                  color: '#466699',
                }}
              >
                <Search size={27} />
                {l.text.split('\n')[0]} / {l.text.split('\n')[1]}
              </div>
            </div>
            <div
              style={{ display: 'flex', gap: 18, marginTop: 25, height: 410 }}
            >
              {[
                [Plane, 'Flights', '#ff7732'],
                [Map, 'Map', c],
                [Camera, 'Photos', '#f14c85'],
              ].map(([Icon, label, color], i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    position: 'relative',
                    borderRadius: 34,
                    overflow: 'hidden',
                    background: i === 1 ? c : 'white',
                    color: i === 1 ? 'white' : '#1d3461',
                    textAlign: 'center',
                    boxShadow: '0 11px 21px #12236c11',
                    fontSize: 32,
                    fontWeight: 800,
                    transform:
                      'scale(' +
                      (1 -
                        0.12 * Math.sin(Math.PI * flip) * (i === 1 ? 1 : -1)) +
                      ')',
                  }}
                >
                  <div
                    style={{
                      height: 238,
                      position: 'relative',
                      overflow: 'hidden',
                      background: light(color, 72),
                    }}
                  >
                    {i === 2 ? (
                      <Coast s={s} />
                    ) : i === 1 ? (
                      <>
                        <div
                          style={{
                            ...fill,
                            background:
                              'repeating-linear-gradient(25deg,transparent 0 55px,#fff 56px 65px),repeating-linear-gradient(-68deg,transparent 0 76px,#fff 77px 85px)',
                          }}
                        />
                        <MapPin
                          size={122}
                          fill={color}
                          color="white"
                          style={{
                            position: 'relative',
                            marginTop: 52,
                            transform: 'translateY(' + m.tilt * 16 + 'px)',
                          }}
                        />
                      </>
                    ) : (
                      <Plane
                        size={135}
                        fill={color}
                        color={color}
                        style={{
                          marginTop: 50,
                          transform:
                            'translate(' +
                            m.tilt * 10 +
                            'px,' +
                            -12 * m.tilt +
                            'px)',
                        }}
                      />
                    )}
                  </div>
                  <div style={{ marginTop: 27 }}>{label}</div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      gap: 9,
                      marginTop: 19,
                    }}
                  >
                    {[1, 2, 3].map((n) => (
                      <div
                        key={n}
                        style={{
                          width: 38,
                          height: 10,
                          borderRadius: 18,
                          background: i === 1 ? 'white' : light(color, 40),
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Page l={l} s={s} />
        )}
        <Light s={s} />
      </Face>
    </>
  )
}
function Background({ l, m }) {
  const { s, tilt, lift } = m
  const c = l.backdrop
  const night = l.shot === 'Gallery',
    phone = l.shot === 'Phone'
  const colors = night
    ? ['#6936cd', '#2c67bc', '#913e86']
    : [l.color, light(l.color, 40), light(c, 65)]
  return (
    <div
      style={{
        ...fill,
        overflow: 'hidden',
        background:
          'radial-gradient(ellipse at 50% 39%,' +
          (night ? '#322464' : light(c, 68)) +
          ',' +
          c +
          ' 68%,' +
          dark(c, 14) +
          ')',
      }}
    >
      {[
        [130, 270, 330],
        [935, 1690, 470],
        [1050, 420, 350],
        [10, 1375, 240],
      ].map(([x, y, w], i) => (
        <Face
          key={i}
          w={w}
          h={w}
          r={w}
          x={x - 540 + tilt * 75}
          y={y - 960 + lift * 74}
          paint={colors[i % 3]}
          style={{ filter: 'blur(' + (night ? 66 : 45) + 'px)', opacity: 0.55 }}
        />
      ))}
      {night ? (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <Face
              key={i}
              w={310}
              h={204}
              r={29}
              x={(i % 2 ? -1 : 1) * (365 + 90 * Math.cos(i + s * 5))}
              y={-820 + i * 383 + 78 * Math.sin(i + 6 * s)}
              paint={['#ff844a', '#914dff', '#f2559b', '#4473e4', '#aa51fb'][i]}
              style={{ filter: 'blur(19px)', opacity: 0.75 }}
            />
          ))}
        </>
      ) : (
        <>
          {!phone && (
            <>
              <Face
                w={510}
                h={1400}
                r={115}
                x={-395 + tilt * 42}
                y={244}
                paint={
                  'linear-gradient(126deg,' +
                  light(c, 14) +
                  ',' +
                  dark(c, 34) +
                  ')'
                }
                style={{
                  transform: 'rotate(-8deg)',
                  boxShadow: 'inset 18px 6px 6px #ffffff40',
                  filter: 'blur(7px)',
                }}
              />
              <Face
                w={479}
                h={985}
                r={111}
                x={506}
                y={590 - lift * 53}
                paint={
                  'linear-gradient(165deg,' +
                  dark(c, 14) +
                  ',' +
                  dark(c, 32) +
                  ')'
                }
                style={{
                  boxShadow: 'inset 18px 6px 6px #ffffff39',
                  filter: 'blur(10px)',
                }}
              />
            </>
          )}
          <Face
            w={910}
            h={776}
            x={0}
            y={phone ? 873 : 737}
            r={'50% 50% 0 0 / 12% 12% 0 0'}
            paint={
              'linear-gradient(90deg,' +
              dark(c, 24) +
              ',' +
              c +
              ' 36%,' +
              light(c, 13) +
              ' 67%,' +
              dark(c, 11) +
              ')'
            }
          >
            <Face
              w={910}
              h={185}
              r="50%"
              y={-296}
              paint={
                'linear-gradient(178deg,' +
                dark(c, 18) +
                ',' +
                light(c, 22) +
                ')'
              }
            />
            <Face
              w={phone ? 440 : 535}
              h={78}
              r="50%"
              y={-288}
              paint={dark(c, 48)}
              style={{
                opacity: 0.45,
                filter: 'blur(22px)',
                transform: 'scaleX(' + (phone ? 0.87 + 0.31 * m.turn : 1) + ')',
              }}
            />
          </Face>
        </>
      )}
      {l.details &&
        [
          [126, 544, 118],
          [887, 308, 164],
          [966, 1309, 115],
          [107, 1504, 218],
        ].map(([x, y, w], i) => (
          <Face
            key={i}
            w={w}
            h={w}
            x={x - 540 + 38 * Math.cos(5 * s + i)}
            y={y - 960 + 47 * Math.sin(s * 5 + i)}
            r={w}
            paint="radial-gradient(circle at 29% 19%,#fffc 1%,#ffffff50 9%,#ffffff04 36%,#13106516 64%,#fff8 86%,#fff0)"
            style={{
              boxShadow:
                'inset 5px 6px 5px #fff6,inset -9px -12px 15px #ffffff69, 2px 8px 14px #1528641c',
              filter: i === 3 ? 'blur(10px)' : 'none',
            }}
          />
        ))}
    </div>
  )
}
function Lockup({ l, m }) {
  const [brand, tag] = l.text.split('\n'),
    appear = ramp(m.s, 0.03, 0.29)
  return (
    <div
      style={{
        ...fill,
        ...centered,
        background: l.environment ? l.backdrop : 'transparent',
      }}
    >
      <div style={{ textAlign: 'center', color: '#152452', marginTop: -134 }}>
        <div
          style={{
            ...centered,
            margin: '0 auto',
            background: l.color,
            width: 236,
            height: 236,
            borderRadius: 68,
            boxShadow:
              'inset 0 5px 4px #ffffff40,0 22px 53px ' + light(l.color, 67),
            transform:
              'rotate(' +
              (-16 + 16 * appear) +
              'deg) scale(' +
              (1.48 - 0.48 * appear) +
              ')',
          }}
        >
          <Mark art={l.art || l.satellites?.[0]} size={185} />
        </div>
        <div
          style={{
            opacity: appear,
            transform: 'translateY(' + (1 - appear) * 70 + 'px)',
          }}
        >
          <div
            style={{
              fontSize: Math.min(148, 1280 / brand.length),
              fontWeight: 850,
              letterSpacing: '-.07em',
              marginTop: 39,
            }}
          >
            {brand}
          </div>
          <div
            style={{
              fontSize: Math.min(48, 1580 / (tag?.length || 1)),
              marginTop: 23,
              letterSpacing: -1.4,
              color: l.color,
            }}
          >
            {tag}
          </div>
        </div>
      </div>
    </div>
  )
}
export function Product({ l, t, p }) {
  const m = productMotion(l, t),
    { s, lift, tilt } = m,
    gallery = l.shot === 'Gallery'
  const spinBlur =
    l.motion && l.shot === 'Phone' ? Math.sin(m.turn * Math.PI) * 5 : 0
  return (
    <div style={{ overflow: 'hidden', position: 'relative' }}>
      {l.shot !== 'Outro' && l.shot !== 'Desk' && l.environment && (
        <div
          style={{
            position: 'absolute',
            width: 1080,
            height: 1920,
            transform: 'scale(' + l.width / 1080 + ')',
            transformOrigin: 'top left',
          }}
        >
          <Background l={l} m={m} />
        </div>
      )}
      <div
        style={{ filter: spinBlur > 0.2 ? 'blur(' + spinBlur + 'px)' : 'none' }}
      >
        <Stage l={l}>
          {l.shot === 'Outro' ? (
            <Lockup l={l} m={m} />
          ) : l.shot === 'Desk' ? (
            <Room l={l} m={m} p={p} Phone={Phone} />
          ) : (
            <>
              {l.shot === 'Phone' ? (
                <Group
                  x={tilt * 25}
                  y={-73 + lift * 36}
                  z={p.depth - 110 * m.turn}
                  yaw={p.yaw + m.spin}
                  pitch={p.pitch + tilt * 8}
                  roll={m.roll}
                >
                  <Phone l={l} m={m} wide={m.turn > 0.5} />
                </Group>
              ) : (
                <>
                  {!gallery && l.environment && (
                    <Group y={262} yaw={p.yaw + tilt * 7}>
                      <Group z={-86}>
                        <Solid
                          w={192}
                          h={304}
                          r={22}
                          d={24}
                          color={dark(l.color, 10)}
                        />
                      </Group>
                      <Group y={151} pitch={90}>
                        <Solid
                          w={417}
                          h={199}
                          d={21}
                          r={49}
                          color={light(l.color, 25)}
                        />
                      </Group>
                    </Group>
                  )}
                  <Group
                    y={-47 + lift * 21}
                    z={p.depth}
                    yaw={p.yaw + tilt * (gallery ? 21 : 10)}
                    pitch={p.pitch + lift * (gallery ? 13 : 4)}
                    roll={tilt * (gallery ? 6 : 2)}
                  >
                    <ButtonShadow w={826} h={gallery ? 596 : 520} z={-67} />
                    <Display l={l} m={m} gallery={gallery} />
                  </Group>
                </>
              )}
            </>
          )}
        </Stage>
      </div>
    </div>
  )
}
export function Card({ l, p, t }) {
  const s = progress(l, t)
  const h = { Message: 132, Button: 114, Pass: 203, Photo: 254 }[l.face]
  const r = l.face === 'Button' ? 57 : 33
  return (
    <Stage w={390} h={h} l={l}>
      <Group yaw={p.yaw} pitch={p.pitch} z={p.depth}>
        <ButtonShadow w={390} h={h} />
        <Solid
          w={390}
          h={h}
          r={r}
          color={l.color}
          paint={l.face === 'Message' ? '#ffffff' : null}
          d={17}
        >
          <Tile l={l} s={s} />
          <Light s={s} />
        </Solid>
      </Group>
    </Stage>
  )
}
export function Pointer({ l, t }) {
  const a = t - l.clickAt,
    ring = ramp(a, 0, 0.42),
    press = Math.sin(Math.PI * ramp(a, -0.1, 0.1))
  return (
    <div style={{ position: 'relative', height: 1, width: '100%' }}>
      {a >= 0 && ring < 1 && (
        <Face
          w={185}
          h={185}
          r="50%"
          style={{
            border: '7px solid white',
            opacity: 1 - ring,
            transform: 'scale(' + ring + ')',
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          top: -13,
          left: '50%',
          transformOrigin: '0 0',
          transform: 'scale(' + (1 - 0.24 * press) + ')',
          filter: 'drop-shadow(2px 9px 9px #0b1b533b)',
        }}
      >
        <Navigation
          size={75}
          strokeWidth={1.5}
          fill={l.color}
          color="white"
          style={{ transform: 'rotate(-90deg)' }}
        />
        {l.text && (
          <div
            style={{
              margin: '-19px 0 0 50px',
              borderRadius: 48,
              fontSize: 32,
              background: l.color,
              padding: '16px 34px',
              color: 'white',
              fontWeight: 740,
              width: 'max-content',
            }}
          >
            {l.text}
          </div>
        )}
      </div>
    </div>
  )
}
