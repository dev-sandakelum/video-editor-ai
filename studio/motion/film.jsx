import {mediaUrl} from './media.js'
import { Control, Tile } from './controls.jsx'
import React from 'react'
import { fonts, usedFonts } from '../system/fonts.js'
import { delayRender, continueRender, cancelRender } from 'remotion'

const pendingFonts = new Map()
function loadFamily(name) {
  if (!pendingFonts.has(name)) {
    const { file, weight } = fonts[name]
    const face = new FontFace(
      'Nova ' + name,
      'url("' + mediaUrl('fonts/' + file) + '")',
      { weight },
    )
    pendingFonts.set(
      name,
      face.load().then((font) => document.fonts.add(font)),
    )
  }
  return pendingFonts.get(name)
}
function useProjectFonts(project) {
  const families = usedFonts(project).join('|')
  React.useLayoutEffect(() => {
    if (!families) return
    const handle = delayRender('Loading ' + families)
    Promise.all(families.split('|').map(loadFamily)).then(
      () => continueRender(handle),
      cancelRender,
    )
  }, [families])
}
import { Flow } from './flow.jsx'
import { Dashboard } from './dashboard-view.jsx'
import { vectorPose, wordStyle } from './vector-motion.js'
import {
  AbsoluteFill,
  Sequence,
  Audio,
  Video,
  Img,

  useCurrentFrame,
  spring,
} from 'remotion'
import {
  pose,
  clamp,
  screen,
  cameraAt,
  volumeAt,
  voiceWindows,
} from '../system/model.js'
import { drawings, Drawing, Glyph, Counter } from './graphics.jsx'
import { Product, Card, Pointer } from './product.jsx'
export { pose }
function Captions({ l, t }) {
  const words = l.text.trim().split(/\s+/)
  const i =
    l.times?.length === words.length
      ? Math.max(
          0,
          l.times.findLastIndex((x) => x <= t),
        )
      : Math.min(words.length - 1, Math.floor((t / l.duration) * words.length))
  const group = l.group || 3,
    n = i - (i % group)
  return words.slice(n, n + group).map((w, j) => (
    <span
      key={j}
      style={{
        display: 'inline-block',
        padding: '0 9px',
        borderRadius: 14,
        ...(j + n === i
          ? {
              background: l.highlight || '#dde1ff',
              color: l.accent || '#1529bf',
            }
          : {}),
      }}
    >
      {w}
    </span>
  ))
}
function Item({ l, edit, mix, voices }) {
  const f = useCurrentFrame(),
    t = f / 30,
    p = pose(l, t),
    a = clamp(f / 12),
    out = clamp((l.duration - t) / 0.32)
  const media = {
    src: l.src ? mediaUrl(l.src) : '',
    volume: (frame) => volumeAt(l, frame, mix, voices),
    trimBefore: Math.round(l.offset * 30),
  }
  if (l.type === 'Audio')
    return (
      <Audio
        {...media}
        loop={l.bus === 'Bed'}
        loopVolumeCurveBehavior="extend"
      />
    )
  const enter = l.effect,
    exit = l.exit || 'None'
  const zoom =
    enter === 'Pop'
      ? spring({ fps: 30, frame: f, config: { damping: 17 } })
      : enter === 'Zoom'
        ? 1 + 0.55 * (1 - a) ** 3
        : 1
  const shadow = l.shadow ? '0 18px 54px #1c285522,0 2px 7px #0f214309' : 'none'
  const focus = l.type === 'Focus',
    edge = l.type === 'Glow',
    src = l.type === 'Image' || l.type === 'Video'
  const blur =
    (focus ? 0 : p.blur) +
    (['Zoom', 'Defocus'].includes(enter) ? 25 * (1 - a) : 0) +
    (exit === 'Defocus' ? 28 * (1 - out) : 0)
  const style = {
    position: 'absolute',
    left: p.x,
    top: p.y,
    width: p.width ?? l.width,
    boxSizing: 'border-box',
    fontFamily:
      ['Text', 'Caption'].includes(l.type) && Object.hasOwn(fonts, l.font)
        ? '"Nova ' + l.font + '", "Segoe UI", sans-serif'
        : 'Segoe UI, sans-serif',
    fontSynthesis: Object.hasOwn(fonts, l.font) ? 'none' : undefined,
    fontSize: l.size,
    fontWeight: l.weight || 600,
    lineHeight: 1.22,
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
    color: l.color,
    textAlign: l.align,
    background: edge
      ? 'radial-gradient(ellipse at center, transparent 44%,' +
        l.color +
        ' 108%)'
      : l.fill,
    padding: l.pad,
    borderRadius: l.radius,
    boxShadow: shadow,
    opacity:
      p.opacity *
      (['Fade', 'Defocus', 'Rise'].includes(enter) ? a : 1) *
      (exit !== 'None' ? out : 1),
    transform:
      'translate(-50%,-50%) translateY(' +
      ((enter === 'Rise' ? 90 * (1 - a) ** 3 : 0) -
        (exit === 'Lift' ? 130 * (1 - out) : 0)) +
      'px) rotate(' +
      p.angle +
      'deg) scale(' +
      p.scale * zoom * (exit === 'Shrink' ? 0.7 + 0.3 * out : 1) +
      ')',
    filter: blur ? 'blur(' + blur + 'px)' : undefined,
    outline: edit?.selected === l.id ? '4px solid #7959ff' : '',
    cursor: edit ? 'move' : 'default',
    touchAction: 'none',
    pointerEvents: edge ? 'none' : 'auto',
    userSelect: 'none',
  }
  if (focus) style.backdropFilter = 'blur(' + p.blur + 'px)'
  if (a < 1) {
    const u = a * a * (3 - 2 * a)
    if (enter === 'Slide')
      style.clipPath = 'inset(0 0 0 ' + (1 - u) * 100 + '%)'
    if (enter === 'Iris') style.clipPath = 'circle(' + u * 72 + '% at 50% 50%)'
  }
  const crop = {
    width: '100%',
    height: l.fit && l.fit !== 'Natural' ? l.height : 'auto',
    objectFit: l.fit === 'Contain' ? 'contain' : 'cover',
    objectPosition: (l.panX ?? 50) + '% ' + (l.panY ?? 50) + '%',
    display: 'block',
    borderRadius: l.radius,
  }
  let content
  if (l.type === 'Control') content = <Control l={l} p={p} />
  else if (l.type === 'Tile') {
    style.borderRadius = p.radius
    content = <Tile l={l} p={p} />
  } else if (l.type === 'Dashboard') content = <Dashboard l={l} t={t} />
  else if (l.type === 'Flow') content = <Flow l={l} t={t} />
  else if (l.type === 'Vector') {
    const motion = vectorPose(l, t)
    style.transformOrigin = l.pivotX + '% ' + l.pivotY + '%'
    content = (
      <div
        style={{
          transformOrigin: style.transformOrigin,
          opacity: motion.opacity,
          transform:
            'translateY(' +
            motion.y +
            'px) rotate(' +
            motion.angle +
            'deg) scale(' +
            motion.scale +
            ')',
        }}
      >
        {l.art ? (
          <Img
            src={mediaUrl(l.art)}
            style={{ width: '100%', display: 'block' }}
          />
        ) : (
          <svg
            width={l.width}
            height={l.size * 1.25}
            style={{ display: 'block', overflow: 'visible' }}
          >
            <text {...wordStyle(l)}>{l.text}</text>
          </svg>
        )}
      </div>
    )
  } else if (src)
    content =
      l.type === 'Video' ? (
        <Video {...media} style={crop} />
      ) : (
        <Img src={media.src} style={crop} />
      )
  else if (focus || edge || l.type === 'Box')
    content = <div style={{ height: p.height ?? l.height }} />
  else if (l.type === 'Caption') content = <Captions l={l} t={t} />
  else if (l.type === 'Product3D') content = <Product l={l} p={p} t={t} />
  else if (l.type === 'Card3D') content = <Card l={l} p={p} t={t} />
  else if (l.type === 'Pointer') content = <Pointer l={l} t={t} />
  else if (l.type === 'Icon')
    content = (
      <div style={{ display: 'grid', placeItems: 'center', aspectRatio: '1' }}>
        <Glyph
          name={l.icon}
          src={l.art}
          size={l.width * 0.58}
          color={l.color}
        />
      </div>
    )
  else if (drawings[l.type]) content = <Drawing l={l} t={t} />
  else if (l.type === 'Counter') content = <Counter l={l} t={t} />
  else
    content =
      enter === 'Type'
        ? l.text.slice(
            0,
            Math.ceil(
              ((f + 1) * l.text.length) / Math.min(60, l.duration * 20),
            ),
          )
        : l.text
  if (l.type === 'Text') {
    style.letterSpacing = l.tracking ?? 0
    if (l.gradient)
      content = (
        <span
          style={{
            backgroundImage:
              'linear-gradient(110deg,' +
              l.color +
              ',' +
              (l.endColor || '#74b9ff') +
              ')',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {content}
        </span>
      )
  }
  return (
    <div style={style} onPointerDown={(e) => edit?.drag(e, l)}>
      {content}
    </div>
  )
}
export function Film({ project, edit, voiceActivity }) {
  useProjectFonts(project)
  const f = useCurrentFrame(),
    cam = cameraAt(project.layers, f)
  const voices = React.useMemo(
    () => voiceWindows(project, voiceActivity),
    [project, voiceActivity],
  )
  const draw = (fixed) =>
    project.layers.map(
      (l) =>
        !l.hidden &&
        l.type !== 'Camera' &&
        Boolean(screen(l)) === fixed && (
          <Sequence
            key={l.id}
            from={Math.round(l.start * 30)}
            durationInFrames={Math.max(1, Math.round(l.duration * 30))}
            layout="none"
          >
            <Item l={l} edit={edit} mix={project.mix} voices={voices} />
          </Sequence>
        ),
    )
  return (
    <AbsoluteFill
      style={{
        backgroundColor: project.bg,
        backgroundImage: project.dots
          ? 'radial-gradient(#d9ddea 2px,transparent 2px)'
          : 'none',
        backgroundSize: '52px 52px',
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          transformOrigin: '0 0',
          transform:
            'translate(540px,960px) rotate(' +
            cam.angle +
            'deg) scale(' +
            cam.scale +
            ') translate(' +
            -cam.x +
            'px,' +
            -cam.y +
            'px)',
          filter: cam.blur ? 'blur(' + cam.blur + 'px)' : undefined,
        }}
      >
        {draw(false)}
      </AbsoluteFill>
      {draw(true)}
    </AbsoluteFill>
  )
}
