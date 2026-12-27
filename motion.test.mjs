import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { layer, volumeAt, pose, cameraAt, screen } from './model.mjs'
import { showcase } from './scenes.mjs'
import { cues } from './cues.mjs'
test('cue library and all six scenes have media, positive durations and unique clips', () => {
  const p = showcase()
  assert.equal(p.seconds, 24.5)
  assert.equal(new Set(p.layers.map((x) => x.id)).size, p.layers.length)
  for (const l of p.layers) {
    assert.ok(
      l.start >= 0 &&
        l.duration > 0 &&
        l.duration + l.start <= p.seconds + 0.001,
    )
    if (l.src) assert.ok(existsSync('public/' + l.src))
  }
  for (const name in cues)
    assert.ok(existsSync('public/assets/effects/nova-fx-' + name + '.wav'))
  assert.ok(existsSync('public/nova-catalog.png'))
})
test('blur keys remain compatible with earlier project poses', () => {
  const l = layer('Focus', 0, {
    blur: 4,
    keys: [
      { t: 2, blur: 20, x: 800 },
      { t: 4, x: 400 },
    ],
  })
  assert.equal(pose(l, 1).blur, 12)
  assert.equal(pose(l, 3).x, 600)
  assert.equal(pose(l, 4).blur, 4)
  assert.ok(Object.values(pose(l, 3)).every(Number.isFinite))
})
test('camera stops at its out point and captions stay pinned', () => {
  const layers = [layer('Camera', 1, { duration: 2 })]
  assert.equal(cameraAt(layers, 0).scale, 1)
  assert.equal(cameraAt(layers, 60).scale, 1.32)
  assert.equal(cameraAt(layers, 90).scale, 1)
  assert.ok(screen(layer('Caption')))
})
test('mix, duck and fade multiply without affecting unvoiced passages', () => {
  const bed = layer('Audio', 0, {
    bus: 'Bed',
    duration: 4,
    duck: true,
    fadeIn: 1,
    fadeOut: 1,
  })
  const voice = layer('Audio', 1.5, { duration: 1 })
  const value = (f) => volumeAt(bed, f, { Bed: 0.5 }, [voice])
  assert.equal(value(15), 0.25)
  assert.equal(value(30), 0.5)
  assert.equal(value(60), 0.13)
  assert.equal(value(105), 0.25)
})

import {
  musicMax,
  voiceWindows,
  voiceSources,
  setMusicSource,
  blank,
} from './model.mjs'
test('Bed always anticipates speech and recovers smoothly, even with duck disabled', () => {
  const bed = layer('Audio', 1, { bus: 'Bed', duck: false, volume: 1 })
  const speech = [{ start: 2, duration: 1 }]
  const level = (f) => volumeAt(bed, f, { Bed: 0.4 }, speech)
  assert.equal(level(18), 0.4)
  assert.ok(level(26) < 0.4 && level(26) > level(30))
  assert.equal(level(30), 0.4 * 0.26)
  assert.equal(level(62), level(30))
  assert.ok(level(69) > level(62) && level(69) < level(79))
  assert.equal(level(79), 0.4)
  assert.equal(
    volumeAt(bed, 35, { Bed: 0.4 }, [...speech, ...speech]),
    level(35),
  )
  assert.equal(volumeAt({ ...bed, volume: 2 }, 10, { Bed: 0.4 }), 0.4)
  assert.equal(volumeAt(bed, 40, { Bed: 0 }, speech), 0)
  assert.equal(volumeAt(bed, 10), 0.3)
  assert.equal(volumeAt({ ...bed, bus: 'Effects' }, 35, {}, speech), 1)
})
test('silence inside trimmed narration, mute and missing analysis are handled separately', () => {
  const voice = layer('Audio', 2, {
    bus: 'Voice',
    src: 'voice.wav',
    offset: 1,
    duration: 4,
  })
  const p = {
    ...blank,
    layers: [
      voice,
      layer('Audio', 0, { bus: 'Bed' }),
      { ...voice, hidden: true },
      { ...voice, volume: 0 },
    ],
  }
  const activity = {
    'voice.wav': [
      [0, 2],
      [4, 6],
    ],
  }
  assert.deepEqual(voiceSources(p), ['voice.wav'])
  assert.deepEqual(voiceWindows(p, activity), [
    { start: 2, duration: 1 },
    { start: 5, duration: 1 },
  ])
  assert.equal(volumeAt(p.layers[1], 120, {}, voiceWindows(p, activity)), 0.3)
  assert.deepEqual(voiceWindows(p, { 'voice.wav': [] }), [])
  assert.deepEqual(voiceWindows(p, { 'voice.wav': null }), [voice])
  assert.deepEqual(voiceWindows({ ...p, mix: { Voice: 0 } }, activity), [])
})
test('replacing a song preserves level, timing, fades and other channels', () => {
  const p = setMusicSource({ ...blank, mix: { Voice: 0.83 } }, 'one.wav', 'A', {
    max: 0.42,
  })
  const old = p.layers[0]
  Object.assign(old, {
    start: 1,
    duration: 6,
    offset: 4,
    fadeIn: 0.1,
    volume: 0.8,
  })
  const q = setMusicSource(p, 'two.wav', 'B')
  assert.deepEqual(q.layers, [{ ...old, src: 'two.wav', text: 'B', offset: 0 }])
  assert.equal(old.src, 'one.wav')
  assert.equal(musicMax(q), 0.42)
  assert.equal(q.mix.Voice, 0.83)
  assert.throws(() => setMusicSource(q, 'bad.wav', 'x', { max: 1.1 }))
  assert.throws(() =>
    setMusicSource(
      { ...p, layers: [old, { ...old, id: 'two' }] },
      'a.wav',
      'A',
    ),
  )
})
