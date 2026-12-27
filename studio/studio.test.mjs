import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
  showcase,
  scene,
  validate,
  layer,
  blank,
  migrate,
  revise,
  splitClip,
  captions,
  sound,
  voiceClips,
  assets,
  productShowcase,
  productShots,
  productMotion,
  pose,
} from './api.mjs'
import { matchSpeech } from './project.mjs'

test('product example contains every shot, timed narration and editable foreground layers', () => {
  const p = productShowcase()
  assert.equal(validate(p).voices, 6)
  assert.deepEqual(
    p.layers.filter((l) => l.type === 'Product3D').map((l) => l.shot),
    productShots,
  )
  assert.equal(
    validate(productShowcase({ withSound: false, withVoice: false }), {
      noVoice: true,
    }).files,
    0,
  )
  for (const v of voiceClips(p)) {
    const text = p.layers
      .filter(
        (l) =>
          l.type === 'Caption' &&
          l.start >= v.start &&
          l.start < v.start + v.duration,
      )
      .map((l) => l.text)
      .join(' ')
    assert.equal(text, v.transcript)
  }
  for (const cursor of p.layers.filter((l) => l.type === 'Pointer')) {
    assert.ok(
      p.layers.some(
        (l) =>
          l.src === 'nova-fx-click.wav' &&
          Math.abs(l.start - cursor.start - cursor.clickAt) < 0.01,
      ),
    )
  }
})

test('3D keys and choreography survive splits and a held phase stays fixed', () => {
  const shot = layer('Product3D', 2, {
    shot: 'Phone',
    duration: 6,
    yaw: -30,
    keys: [{ t: 4, yaw: 30, depth: 200, pitch: 10 }],
  })
  const [a, b] = splitClip(shot, 4)
  assert.equal(pose(a, 2).depth, 100)
  assert.equal(pose(b, 0).yaw, 0)
  assert.equal(pose(b, 0).pitch, 5)
  for (const [clip, offset, ref] of [
    [a, 1, 1],
    [b, 0, 2],
    [b, 2, 4],
  ]) {
    assert.ok(
      Math.abs(
        productMotion(clip, offset).spin - productMotion(shot, ref).spin,
      ) < 1e-6,
    )
  }
  const frozen = { ...shot, motion: false, phase: 0.79 }
  assert.deepEqual(
    productMotion(frozen, 0),
    productMotion(splitClip(frozen, 3)[1], 1),
  )
  const cursor = layer('Pointer', 1, { clickAt: 0.75 })
  assert.equal(splitClip(cursor, 1.5)[1].clickAt, 0.25)
})

test('phone clears desk across the fold and lands with the display facing up', () => {
  const desk = layer('Product3D', 0, { shot: 'Desk', duration: 7 })
  for (let f = 0; f <= 210; f++) {
    const { fold, phoneY } = productMotion(desk, f / 30)
    const angle = (fold * Math.PI) / 2
    const reach =
      (0.5 + 0.41 * fold) * (466 * Math.cos(angle) + 42 * Math.sin(angle))
    assert.ok(phoneY + reach <= 316)
  }
  assert.equal(productMotion(desk, 7).overhead, 1)
  assert.equal(productMotion(desk, 7).fold, 1)
})

test('3D asset collection and geometry validation apply to both output paths', () => {
  const make = (l) => ({ ...blank, layers: [l] })
  const p = make(
    layer('Product3D', 0, {
      art: 'a.png',
      satellites: ['mark.png', 'p.png', 'w.png'],
    }),
  )
  assert.deepEqual(assets(p), ['a.png', 'mark.png', 'p.png', 'w.png'])
  for (const item of [
    layer('Product3D', 0, { shot: 'bad' }),
    layer('Card3D', 0, { face: 'bad' }),
    layer('Product3D', 0, { keys: [{ t: 1, depth: 2050 }] }),
    layer('Card3D', 0, { keys: [{ t: 1, pitch: NaN }] }),
    layer('Card3D', 0, { perspective: 0 }),
    layer('Pointer', 0, { clickAt: Infinity }),
  ])
    assert.throws(
      () => validate(make(item), { noVoice: true }),
      /product|Depth|keys|pointer/,
    )
})

test('narrated sample contains actual recordings and timed captions for every beat', () => {
  const p = showcase()
  assert.equal(validate(p).voices, 6)
  for (const v of voiceClips(p)) {
    assert.ok(fs.statSync('public/' + v.src).size > 4096)
    const text = p.layers
      .filter(
        (l) =>
          l.type === 'Caption' &&
          l.start >= v.start &&
          l.start < v.start + v.duration,
      )
      .map((l) => l.text)
      .join(' ')
    assert.equal(text, v.transcript)
  }
  assert.ok(assets(p).includes('nova-catalog.png'))
})
test('silent, muted and effects-only timelines stop unless intentional', () => {
  for (const clips of [
    [sound('click', 0)],
    scene(0, 0, true, false),
    [layer('Audio', 0, { src: 'node-loop.mp3', volume: 0 })],
    [layer('Audio', 0, { src: 'node-loop.mp3', hidden: true })],
  ]) {
    const p = { ...blank, layers: clips }
    assert.throws(() => validate(p), /No audible Voice/)
    assert.equal(validate(p, { noVoice: true }).voices, 0)
  }
  assert.throws(
    () => validate({ ...showcase(), mix: { Voice: 0 } }),
    /No audible Voice/,
  )
})
test('legacy migration and revision preserve source, are idempotent, reject future schema', () => {
  const source = JSON.parse(fs.readFileSync('nodejs.json'))
  const p = migrate(source)
  assert.equal(validate(p).voices, 1)
  assert.equal(source.schemaVersion, undefined)
  assert.deepEqual(migrate(p), p)
  assert.throws(() => migrate({ ...p, schemaVersion: 999 }))
  const q = revise(p, 'node3', { text: 'Updated' })
  assert.notEqual(
    p.layers.find((l) => l.id === 'node3').text,
    q.layers.find((l) => l.id === 'node3').text,
  )
  assert.throws(() => revise(p, 'unknown', null))
})
test('split uses absolute time, keeps source offsets and key poses continuous', () => {
  const l = layer('Video', 2, {
    src: 'clip.mp4',
    offset: 1,
    keys: [{ t: 3, x: 840 }],
  })
  const [a, b] = splitClip(l, 3.5)
  assert.equal(a.duration + b.duration, l.duration)
  assert.equal(b.offset, 2.5)
  assert.equal(a.keys.at(-1).x, b.x)
  assert.notEqual(a.id, b.id)
  assert.throws(() => splitClip(l, 1))
})
test('word timings are clip relative and transcript order matters', () => {
  const parts = captions(
    [
      { word: 'Hi', start: 0.2, end: 0.4 },
      { word: 'there.', start: 0.5, end: 0.7 },
    ],
    { start: 3 },
  )
  assert.deepEqual(parts[0].times, [0, 0.3])
  assert.equal(matchSpeech('How is shipping?', 'how is shipping'), 1)
  assert.ok(matchSpeech('How is shipping?', 'shipping is how') < 0.54)
  assert.equal(matchSpeech('Where is the order?', ''), 0)
})
test('broken media, overrun and duplicate layers fail before encoding', () => {
  const p = showcase()
  assert.throws(() => validate({ ...p, seconds: 1 }), /past end/)
  assert.throws(
    () => validate({ ...p, layers: [...p.layers, p.layers[0]] }),
    /duplicate/,
  )
  assert.throws(
    () =>
      validate({
        ...p,
        layers: [...p.layers, layer('Image', 0, { src: '../outside.png' })],
      }),
    /invalid public/,
  )
})
