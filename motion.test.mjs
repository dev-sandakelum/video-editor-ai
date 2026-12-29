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

test('Local typography includes licenses and stages only selected families', async () => {
  const { fonts, usedFonts } = await import('./fonts.mjs')
  assert.equal(Object.keys(fonts).length, 39)
  for (const { file, license } of Object.values(fonts)) {
    assert.ok(existsSync('public/fonts/' + file))
    assert.ok(existsSync('public/fonts/' + license))
  }
  const layers = ['Anton', 'Anton', 'System', 'Noto Sans Sinhala', '../bad'].map(
    (font, i) => ({ type: i ? 'Caption' : 'Text', font }),
  )
  assert.deepEqual(usedFonts({ layers }), ['Anton', 'Noto Sans Sinhala'])
})

test('SaaS layouts insert on frame boundaries with independent editable layers', async () => {
  const {socialScene, socialScenes, socialReel, validate, revise} = await import('./studio/api.mjs')
  const reel = socialReel()
  assert.equal(reel.seconds,36)
  assert.equal(socialScenes.length,9)
  validate(reel,{noVoice:true})
  for (const name of socialScenes) {
    const layers = socialScene(name,1.023)
    assert.equal(layers[0].text,'Backdrop')
    assert.ok(layers.some(l => l.keys.length))
    for (const l of layers) {
      assert.ok(l.start >= 1)
      assert.equal(Math.round((l.start+l.duration)*30),151)
    }
    const copy = socialScene(name,1.023,{background:false,brand:'Acme'})
    assert.ok(copy.every(l => l.text!=='Backdrop' && !layers.some(a=>a.id===l.id)))
    assert.equal(copy.at(-1).text,'Acme')
  }
  const original = socialScene('Fan').find(l=>l.text==='One tap.')
  const legacy = {seconds:4,layers:[original]}
  assert.equal(revise(legacy,original.id,{text:'Tap'}).layers[0].text,'Tap')
  assert.equal(original.text,'One tap.')
  assert.throws(()=>socialScene('missing'),/Unknown social scene/)
})

test('Social motion keeps chart bases fixed and badges in orbit', async () => {
  const {socialScene} = await import('./studio/api.mjs')
  const bars = socialScene('Steps').filter(l=>l.text.startsWith('Progress '))
  assert.equal(bars.length,7)
  for (const bar of bars) {
    for (const t of [0,.3,.72,.9,1,1.85,2.25]) {
      const p = pose(bar,t)
      assert.ok(Math.abs(p.y+p.height/2-1510)<.01)
    }
  }
  const badges = socialScene('Orbit').filter(l=>l.keys.length===18)
  assert.equal(badges.length,6)
  for(const l of badges) for(const k of l.keys) {
    assert.ok(Math.abs(Math.hypot((k.x-540)/376,(k.y-1110)/349)-1)<.001)
  }
})

test('Agent demos keep editable layers and optional cues within both scenes', async () => {
  const { agentScene, agentScenes, agentReel, validate } = await import('./studio/api.mjs')
  const demo = agentReel()
  validate(demo, { noVoice: true })
  assert.equal(demo.seconds, 21)
  for (const [name, length] of Object.entries(agentScenes)) {
    const layers = agentScene(name, 2)
    for (const l of layers) {
      assert.ok(l.start >= 2 && l.start + l.duration <= 2 + length + 1e-6)
      assert.ok(l.keys.every(k => k.t >= 0 && k.t <= l.duration))
      if (l.type === 'Audio') assert.equal(l.bus, 'Effects')
    }
    const overlay = agentScene(name, 2, {withSound:false, backdrop:false})
    assert.ok(!overlay.some(l => ['Audio','Camera'].includes(l.type) || l.text==='Backdrop'))
  }
  assert.throws(() => agentScene('Agent QA',0,{checks:['Only one']}), /four QA/)
  assert.throws(() => agentScene('unknown'), /Invalid agent/)
})

test('QA click cues match reviewer contact and the night tile fits the phone', async () => {
  const { agentScene } = await import('./studio/api.mjs')
  const qa = agentScene('Agent QA', 1.2)
  const pointers = qa.filter(l => l.type === 'Pointer')
  assert.equal(pointers.length,3)
  assert.equal(qa.filter(l=>l.text==='Passed').length,4)
  for (const p of pointers) {
    assert.ok(qa.some(l=>l.src?.endsWith('click.wav') && Math.abs(l.start-p.start-p.clickAt)<.001))
  }
  const travel = agentScene('Travel app',0,{night:'replacement.png'})
  const night = travel.find(l=>l.text==='Night walk')
  const screen = travel.find(l=>l.text==='Glass screen')
  assert.equal(night.art,'replacement.png')
  const full = pose(night,11-night.start)
  for (const key of ['x','y','width','height','radius']) assert.equal(full[key],screen[key])
  assert.ok(pose(travel.find(l=>l.type==='Camera'),11).scale>1)
})
