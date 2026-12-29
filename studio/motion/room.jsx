import React from 'react'
import { Map, Heart, Plane, Camera, Compass, Search } from 'lucide-react'
import { Face, Group, Solid, light, dark } from './spatial.jsx'
import { Page, Mark, Coast } from './product-art.jsx'
import { ramp } from './product-motion.js'

const row = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-evenly',
}
function Clock({ s, c }) {
  return (
    <Group y={-766} z={-700} x={40}>
      <Face
        w={344}
        h={344}
        z={-23}
        r="50%"
        paint="#13266046"
        y={22}
        x={-12}
        style={{ filter: 'blur(16px)' }}
      />
      <Solid w={320} h={320} d={40} r={160} facets={10} color={c}>
        <Face
          w={286}
          h={286}
          r="50%"
          paint="white"
          style={{ boxShadow: 'inset 0 3px 10px #2744714d' }}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <Face
              w={8}
              h={16}
              r={6}
              key={i}
              paint={light(c, 48)}
              style={{
                transform: 'rotate(' + 30 * i + 'deg) translateY(-120px)',
              }}
            />
          ))}
          {[48, 95].map((n, i) => (
            <Face
              key={n}
              w={12}
              h={n}
              paint={c}
              r={8}
              style={{
                transform:
                  'rotate(' +
                  (i ? 130 + s * 435 : -52 + s * 36) +
                  'deg) translateY(-50%)',
              }}
            />
          ))}
          <Face w={28} h={28} r={20} paint={dark(c, 42)} />
        </Face>
      </Solid>
    </Group>
  )
}
function Keyboard() {
  return (
    <Group pitch={90} x={-427} y={288} z={398} roll={-6}>
      <Face
        w={604}
        h={224}
        r={34}
        z={-22}
        y={11}
        x={-10}
        paint="#1e326f48"
        style={{ filter: 'blur(15px)' }}
      />
      <Solid w={601} h={224} r={31} d={19} color="#fdfaff">
        <div
          style={{
            padding: 15,
            display: 'grid',
            gap: 8,
            gridTemplateColumns: 'repeat(12,1fr)',
          }}
        >
          {Array.from({ length: 43 }, (_, i) => (
            <div
              key={i}
              style={{
                gridColumn: i === 39 ? 'span 6' : 'auto',
                height: 41,
                borderRadius: 9,
                background:
                  i === 11 ? '#ff9e52' : i % 6 === 0 ? '#fa79ab' : '#ffaacb',
                boxShadow:
                  'inset 0 -6px 0 #9f255440, 0 3px 3px #69152b20, inset 0 2px 2px #fff5',
              }}
            />
          ))}
        </div>
      </Solid>
    </Group>
  )
}
function Set({ l, m }) {
  const c = l.color
  return (
    <>
      <Face
        w={4200}
        h={4200}
        z={-776}
        paint={
          'linear-gradient(132deg,' +
          light(l.backdrop, 54) +
          ',' +
          l.backdrop +
          ' 65%,' +
          dark(l.backdrop, 13) +
          ')'
        }
      />
      <Group x={735} y={-302} z={-749}>
        <Face
          w={655}
          h={1140}
          r={55}
          paint="#fff"
          style={{
            border: '21px solid ' + light(c, 28),
            boxShadow: '0 0 150px 62px #ffffffab',
          }}
        />
        <Face w={640} h={22} y={-193} paint={light(c, 28)} />
        <Face w={22} h={1100} paint={light(c, 28)} />
      </Group>
      <Group x={-731} y={-290} z={-623} yaw={36}>
        <Face
          w={562}
          h={916}
          r={32}
          paint="#ffa6cc"
          style={{ boxShadow: '16px 23px 42px #152c6b40' }}
        />
        <Face
          w={338}
          h={372}
          z={12}
          y={-132}
          r={8}
          paint="white"
          style={{
            padding: 18,
            transform: 'rotate(-8deg)',
            boxShadow: '2px 8px 9px #75397240',
          }}
        >
          <div style={{ position: 'relative', width: '100%', height: 274 }}>
            <Coast warm />
          </div>
        </Face>
        {['#fbd35a', '#fc759a', '#76bafa'].map((x, i) => (
          <Face
            key={i}
            w={120}
            h={139}
            x={i * 148 - 160}
            y={227 - i * 17}
            z={21}
            paint={x}
            style={{
              transform: 'rotate(' + (i * 8 - 7) + 'deg)',
              boxShadow: '1px 9px 6px #75397240',
            }}
          />
        ))}
      </Group>
      <Clock c={c} s={m.s} />
      <Group pitch={90} y={316}>
        <Solid w={1620} h={1530} d={77} r={68} color={light(l.backdrop, 16)} />
        <Face
          w={900}
          h={440}
          r="50%"
          z={1}
          paint="#27377149"
          style={{ filter: 'blur(65px)', opacity: 1 - m.overhead }}
        />
      </Group>
      <Face w={3200} h={2400} y={1550} z={-710} paint={dark(l.backdrop, 19)} />
      <Keyboard />
      <Group x={485} y={165} z={-229} yaw={-15}>
        <Group y={147} pitch={90}>
          <Face
            w={241}
            h={240}
            r={40}
            paint="#30246659"
            style={{ filter: 'blur(19px)' }}
          />
        </Group>
        <Solid w={217} h={277} r={18} d={185} color="#fd83b5" />
        <Group y={-68} z={13}>
          <Solid w={235} h={126} r={17} d={206} color="#ff994c">
            <Face w={100} h={100}>
              <Mark size={100} art={l.satellites?.[0]} />
            </Face>
          </Solid>
        </Group>
      </Group>
      <Group pitch={90} x={423} y={294} z={372} roll={14}>
        <Solid w={136} h={244} r={65} d={20} color="white">
          <Face w={11} h={37} r={6} paint={l.backdrop} y={-64} />
        </Solid>
      </Group>
    </>
  )
}
function Responsive({ l, m }) {
  const { fan, s } = m
  const enter = ramp(s, 0.04, 0.21)
  const compact = ramp(s, 0.35, 0.47)
  const c = l.color
  return (
    <>
      <Group y={-49} z={-116} scale={1 - ramp(s, 0.48, 0.56)}>
        <Group y={231} z={-97}>
          <Solid w={162} h={239} d={46} r={13} color="#e6effc" />
        </Group>
        <Group y={345} z={-95} pitch={90}>
          <Solid w={351} h={199} r={36} d={20} color="#fff" />
        </Group>
        <Solid w={838} h={517} d={40} r={39} color={c}>
          <Face
            w={110}
            h={110}
            style={{ transform: 'scale(' + (1 - enter) + ')' }}
          >
            <Mark size={110} />
          </Face>
        </Solid>
        {compact < 1 && (
          <Group z={3} scale={Math.max(0.001, enter * (1 - compact))}>
            <Face
              w={802}
              h={480}
              r={23}
              paint="#fff"
              style={{ overflow: 'hidden' }}
            >
              <Page l={l} s={s * 3} />
            </Face>
          </Group>
        )}
        {l.details && (
          <Group y={258} z={63} scale={Math.max(0.001, enter * (1 - compact))}>
            <Face
              w={416}
              h={63}
              r={44}
              paint="#f961a2"
              style={{
                ...row,
                color: 'white',
                boxShadow: '0 16px 35px #1f30602e',
              }}
            >
              {[Compass, Plane, Map, Search, Heart, Camera].map((Icon, i) => (
                <Icon key={i} size={29} />
              ))}
            </Face>
          </Group>
        )}
      </Group>
      {fan > 0.001 &&
        [-1, 1].map((n) => (
          <Group key={n} z={-67} y={-46} x={n * 265 * fan} scale={0.49 * fan}>
            <Face
              w={445}
              h={878}
              r={34}
              paint="white"
              style={{ overflow: 'hidden', boxShadow: '0 22px 43px #162b643b' }}
            >
              <Page
                l={{ ...l, color: n === 1 ? '#f38046' : '#7357dd' }}
                s={s}
                portrait
              />
            </Face>
          </Group>
        ))}
    </>
  )
}
export function Room({ l, p, m, Phone }) {
  const { s, overhead, fold } = m
  const move = ramp(s, 0.25, 0.59)
  const reveal = ramp(s, 0.34, 0.49)
  return (
    <>
      {l.environment && <Face w={3200} h={5100} paint={l.backdrop} z={-1500} />}
      <Group
        pitch={p.pitch - 9 - 81 * overhead}
        yaw={p.yaw + (14 - 25 * move) * (1 - overhead)}
        roll={-13 * overhead}
        x={-66 * overhead}
        y={-26 - 11 * overhead}
        z={p.depth + 153 * (1 - move) + 740 * overhead}
      >
        {l.environment && <Set l={l} m={m} />}
        {s < 0.56 && <Responsive l={l} m={m} />}
        {reveal > 0 && (
          <>
            <Group
              x={91 * fold}
              y={315}
              pitch={90}
              z={-63 + 40 * fold}
              scale={0.94 * fold}
            >
              <Face
                w={430}
                h={900}
                r={63}
                paint="#16327566"
                style={{ filter: 'blur(21px)' }}
              />
            </Group>
            <Group
              x={91 * fold}
              y={m.phoneY}
              z={-25 + 6 * fold}
              pitch={90 * fold}
              scale={reveal * (0.5 + 0.41 * fold)}
            >
              <Group roll={4 * fold}>
                <Phone l={l} m={m} />
              </Group>
            </Group>
          </>
        )}
      </Group>
    </>
  )
}
