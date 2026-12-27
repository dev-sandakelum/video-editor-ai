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
    assert.ok(existsSync('public/nova-fx-' + name + '.wav'))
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
