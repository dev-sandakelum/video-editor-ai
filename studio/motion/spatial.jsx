import React from 'react'

// A group has its origin in the center of the parent. CSS projects all of its
// child geometry together until a face is reached, where UI can be clipped.
const anchor = { position: 'absolute', left: '50%', top: '50%' }
export function Group({
  x = 0,
  y = 0,
  z = 0,
  yaw = 0,
  pitch = 0,
  roll = 0,
  scale = 1,
  children,
}) {
  return (
    <div
      style={{
        ...anchor,
        width: 0,
        height: 0,
        transformStyle: 'preserve-3d',
        transform:
          'translate3d(' +
          x +
          'px,' +
          y +
          'px,' +
          z +
          'px) rotateZ(' +
          roll +
          'deg) rotateX(' +
          pitch +
          'deg) rotateY(' +
          yaw +
          'deg) scale3d(' +
          [scale, scale, scale] +
          ')',
      }}
    >
      {children}
    </div>
  )
}
export function Face({
  w,
  h,
  x = 0,
  y = 0,
  z = 0,
  r = 0,
  paint,
  style,
  children,
}) {
  return (
    <div
      style={{
        ...anchor,
        width: w,
        height: h,
        marginLeft: -w / 2,
        marginTop: -h / 2,
        borderRadius: r,
        background: paint,
        boxSizing: 'border-box',
        ...style,
        transform:
          'translate3d(' +
          x +
          'px,' +
          y +
          'px,' +
          z +
          'px) ' +
          (style?.transform || ''),
      }}
    >
      {children}
    </div>
  )
}
export const tint = (color, to, percent) =>
  'color-mix(in srgb,' + color + ',' + to + ' ' + percent + '%)'
export const light = (color, amt) => tint(color, 'white', amt)
export const dark = (color, amt) => tint(color, '#0c1652', amt)
const faceStyle = {
  backfaceVisibility: 'hidden',
  overflow: 'hidden',
  boxShadow: 'inset 1px 3px 4px #ffffff80,inset -1px -3px 4px #00062c19',
}

// A beveled panel with a distinct back, four side planes and curved corner
// strips. The front plane is z=0. All wall normals point outwards.
export function Solid({
  w,
  h,
  r = 0,
  d = 22,
  color,
  paint,
  back,
  children,
  facets = 5,
}) {
  const cuts = []
  const edge = (x, y, length, theta) => {
    const a = (theta * Math.PI) / 180
    const shade = Math.sin(a + 0.5)
    const base =
      shade > 0
        ? dark(color, Math.round(12 + shade * 24))
        : light(color, Math.round(-shade * 26))
    cuts.push(
      <Group key={cuts.length} x={x} y={y} z={-d / 2} roll={theta} yaw={90}>
        <Face
          w={d + 0.7}
          h={length + 1.2}
          paint={
            'linear-gradient(90deg,' +
            light(base, 28) +
            ',' +
            base +
            ' 20%,' +
            base +
            ' 78%,' +
            dark(base, 12) +
            ')'
          }
          style={{ backfaceVisibility: 'hidden' }}
        />
      </Group>,
    )
  }
  for (const dir of [1, -1]) {
    if (h > 2 * r) edge((dir * w) / 2, 0, h - 2 * r, dir === 1 ? 0 : 180)
    if (w > 2 * r) edge(0, (dir * h) / 2, w - 2 * r, 90 * dir)
  }
  if (r > 0)
    for (let i = 0; i < facets * 4; i++) {
      const theta = ((i + 0.5) * 90) / facets,
        a = (theta * Math.PI) / 180
      const x = Math.cos(a),
        y = Math.sin(a)
      edge(
        Math.sign(x) * (w / 2 - r) + r * x,
        Math.sign(y) * (h / 2 - r) + r * y,
        2 * r * Math.tan(Math.PI / (4 * facets)),
        theta,
      )
    }
  return (
    <>
      {cuts}
      <Group yaw={180} z={-d}>
        <Face
          w={w}
          h={h}
          r={r}
          paint={
            'linear-gradient(145deg,' +
            light(color, 32) +
            ',' +
            color +
            ' 55%,' +
            dark(color, 13) +
            ')'
          }
          style={faceStyle}
        >
          {back}
        </Face>
      </Group>
      <Face
        w={w}
        h={h}
        r={r}
        paint={
          paint ||
          'linear-gradient(150deg,' +
            light(color, 21) +
            ',' +
            color +
            ' 60%,' +
            dark(color, 10) +
            ')'
        }
        style={faceStyle}
      >
        {children}
      </Face>
    </>
  )
}
export function Stage({ l, w = 1080, h = 1920, children }) {
  return (
    <div style={{ height: (l.width * h) / w }}>
      <div
        style={{
          position: 'relative',
          width: w,
          height: h,
          transform: 'scale(' + l.width / w + ')',
          transformOrigin: 'top left',
          perspective: l.perspective,
          whiteSpace: 'nowrap',
          textAlign: 'left',
          lineHeight: 1.1,
          color: '#152452',
          fontFamily: 'Segoe UI, sans-serif',
        }}
      >
        {children}
      </div>
    </div>
  )
}
