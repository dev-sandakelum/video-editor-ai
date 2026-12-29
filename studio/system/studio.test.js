import { test } from 'node:test'
import { inFolder } from './project.js'
test('copied JSON binds media to its own folder without rewriting the original', () => {
  const source = {
    schemaVersion: 1,
    assetScope: 'first',
    layers: [
      {
        src: 'private/first/song.wav',
        art: 'projects/first/assets/a.png',
        satellites: [null, 'assets/visuals/b.svg'],
      },
    ],
  }
  const p = inFolder(source, 'second')
  assert.equal(p.layers[0].src, 'projects/second/assets/song.wav')
  assert.equal(p.layers[0].art, 'projects/second/assets/a.png')
  assert.deepEqual(p.layers[0].satellites, source.layers[0].satellites)
  assert.equal(source.assetScope, 'first')
  assert.throws(() => inFolder(source, '..'))
})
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
} from './api.js'
import { matchSpeech } from './project.js'
import { motionReel } from './api.js'
test('motion reel includes each new dashboard mode and fits its cues', () => {
  const p = motionReel()
  assert.equal(validate(p, { noVoice: true }).seconds, 22)
  assert.deepEqual(
    p.layers.filter((l) => l.type === 'Dashboard').map((l) => l.mode),
    ['Tunnel', 'Apps', 'Connect', 'Folder'],
  )
})
import { dashboard, demoDashboard, panels } from './api.js'
test('dashboard crops, motion timing and assets', () => {
  const p = demoDashboard()
  assert.equal(validate(p, { noVoice: true }).seconds, 15)
  const l = dashboard('nova-catalog.png', {
    columns: 2,
    rows: 2,
    satellites: ['assets/visuals/parts-mark.svg'],
    order: [2, 0],
  })
  assert.deepEqual(panels(l)[3], [0.5, 0.5, 0.5, 0.5])
  assert.deepEqual(assets({ ...p, layers: [l] }), [
    'nova-catalog.png',
    'assets/visuals/parts-mark.svg',
  ])
  assert.equal(splitClip(l, 6)[1].phase, 0.4)
  for (const bad of [
    { order: [4] },
    { regions: [[0.2, 0.4, 0.9, 0.2]] },
    { rows: 0 },
    { mode: 'fake' },
  ]) {
    assert.throws(
      () => validate({ ...p, layers: [{ ...l, ...bad }] }, { noVoice: true }),
      /dashboard/,
    )
  }
})
import { withFlowEnding } from './flow-ending.js'
test('Flow ends on the last frame and packages the supplied portrait', () => {
  const p = showcase()
  const result = withFlowEnding(p)
  const flow = result.layers.find((l) => l.type === 'Flow')
  assert.equal(flow.start + flow.duration, result.seconds)
  assert.equal(flow.screen, true)
  assert.equal(flow.text, '')
  assert.ok(
    assets(result).includes(
      fs.existsSync('assets/flow-portrait.png')
        ? 'flow-portrait.png'
        : 'assets/visuals/parts-mark.svg',
    ),
  )
  assert.equal(validate(result, { noVoice: true }).voices, 0)
  assert.ok(!p.layers.includes(flow))
})
import {
  svgPart,
  vectorPart,
  vectorScene,
  vectorShowcase,
  vectorPose,
  wordSvg,
} from './api.js'
import { animatePart } from './svg-export.js'

test('SVG pieces use a shared drawing board with separate transforms and timing', () => {
  const p = vectorShowcase()
  const summary = validate(p, { noVoice: true })
  assert.equal(summary.seconds, 7)
  assert.equal(p.layers.filter((l) => l.type === 'Vector').length, 31)
  const characters = vectorScene(1, {
    group: 'left',
    words: false,
    effects: false,
  })
  assert.ok(characters.every((l) => l.text.startsWith('left-') && l.start >= 1))
  const a = svgPart('a.svg', [100, 50, 40, 80], 0, {
    unit: 2,
    originX: 40,
    originY: 20,
  })
  assert.deepEqual([a.x, a.y, a.width], [280, 200, 80])
  const b = vectorPart('left-head', 0, { amount: 20 })
  assert.equal(vectorPart('left-head').amount, 4)
  assert.ok(Math.abs(vectorPose(b, 1).angle - 20) < 0.001)
  assert.throws(() => vectorPart('absent'))
  assert.throws(
    () => validate({ ...p, layers: [{ ...b, period: 0 }] }, { noVoice: true }),
    /SVG motion/,
  )
})
test('SVG loops stay in phase across a timeline split', () => {
  const l = vectorPart('left-arm', 1, { period: 1.7, phase: 0.15 })
  const [, right] = splitClip(l, 2.5)
  for (const t of [0, 0.2, 0.8, 1.2])
    assert.ok(
      Math.abs(vectorPose(l, t + 1.5).angle - vectorPose(right, t).angle) <
        1e-7,
    )
})
test('SVG word output preserves case-sensitive attributes and encodes user copy', () => {
  const l = layer('Vector', 0, {
    text: 'design & <code>',
    loop: 'Float',
    period: 1,
    amount: 10,
    duration: 1,
  })
  const svg = wordSvg(l)
  assert.ok(svg.includes('textLength=') && svg.includes('lengthAdjust='))
  assert.ok(svg.includes('design &amp; &lt;code&gt;'))
  const frames = animatePart(l, svg)
  assert.ok(frames.includes('type="translate"'))
  const values = frames
    .match(/type="translate"[^>]*values="([^"]*)"/)[1]
    .split(';')
  assert.equal(values.length, 30)
  assert.notEqual(values[0], values[8])
  assert.ok(frames.includes(Buffer.from(svg).toString('base64')))
})

test('product example contains every shot, optional narration and editable foreground layers', () => {
  assert.equal(validate(productShowcase(), { noVoice: true }).voices, 0)
  const p = productShowcase({ voice: previewClips() })
  assert.equal(voiceClips(p).length, 1)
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
          l.src === 'assets/effects/nova-fx-click.wav' &&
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

function previewClips() {
  return [
    {
      type: 'Audio',
      bus: 'Voice',
      src: 'fixture.wav',
      transcript: 'Example',
      start: 0,
      duration: 1,
    },
    { type: 'Caption', text: 'Example', start: 0, duration: 1 },
  ]
}
test('preview requires no recordings and accepts project-specific captions and voice', () => {
  const demo = showcase()
  assert.equal(validate(demo, { noVoice: true }).voices, 0)
  assert.ok(demo.layers.some((l) => l.type === 'Caption'))
  assert.ok(demo.layers.some((l) => l.bus === 'Effects'))
  assert.throws(() => validate(demo), /No audible Voice/)
  const p = showcase([previewClips()])
  assert.equal(voiceClips(p).length, 1)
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
  assert.ok(assets(p).includes('nova-catalog.png'))
})
test('silent, muted and effects-only timelines stop unless intentional', () => {
  for (const clips of [
    [sound('click', 0)],
    scene(0, 0, true, false),
    [
      layer('Audio', 0, {
        src: 'assets/effects/nova-fx-click.wav',
        bus: 'Voice',
        volume: 0,
      }),
    ],
    [
      layer('Audio', 0, {
        src: 'assets/effects/nova-fx-click.wav',
        bus: 'Voice',
        hidden: true,
      }),
    ],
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
  const source = {
    seconds: 5,
    layers: [
      { type: 'Text', id: 'node3', start: 0, text: 'old' },
      { type: 'Audio', start: 0, src: 'node-loop.mp3' },
    ],
  }
  const p = migrate(source)
  assert.equal(voiceClips(p).length, 1)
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
test('external mode blocks both speech engines but retains existing voice clips', async () => {
  const { audioMode, narrate, voiceClips } = await import('./api.js')
  const previous = process.env.NOVA_EXTERNAL_AUDIO
  try {
    process.env.NOVA_EXTERNAL_AUDIO = '1'
    assert.equal(audioMode(), 'external')
    for (const engine of ['windows', 'edge'])
      await assert.rejects(narrate({ text: '', engine }), /External audio only/)
    assert.equal(voiceClips(showcase([previewClips()])).length, 1)
  } finally {
    if (previous === undefined) delete process.env.NOVA_EXTERNAL_AUDIO
    else process.env.NOVA_EXTERNAL_AUDIO = previous
  }
})
test('motion parts produce independent editable layers and reusable keys', async () => {
  const {
    atom,
    atoms,
    assemble,
    assemblies,
    atomReel,
    reusePart,
    moves,
    motionKeys,
  } = await import('./api.js')
  const p = atomReel()
  assert.equal(validate(p, { noVoice: true }).seconds, 16)
  assert.equal(new Set(p.layers.map((l) => l.id)).size, p.layers.length)
  for (const name of Object.keys(atoms)) assert.equal(atom(name, 2).start, 2)
  for (const name of assemblies) {
    const layers = assemble(name, 3, { duration: 5 })
    assert.ok(
      layers.every((l) => l.start >= 3 && l.start + l.duration <= 8.001),
    )
  }
  const original = atom('Avatar')
  for (const move of moves) {
    const keys = motionKeys(original, move)
    assert.equal(keys.at(-1).t, original.duration)
    assert.ok(keys.every((k) => Object.values(k).every(Number.isFinite)))
  }
  const copy = reusePart(original, 2)
  copy.keys[0].y = 1
  assert.notEqual(copy.keys[0].y, original.keys[0].y)
  assert.notEqual(copy.id, original.id)
  assert.equal(copy.start, 2)
  assert.equal(p.layers.filter((l) => l.text === 'Bar').length, 26)
  assert.throws(() => atom('missing'))
})
test('shape dimensions interpolate, validate and survive a timeline split', () => {
  const box = layer('Box', 0, {
    width: 100,
    height: 20,
    keys: [{ t: 2, width: 400, height: 180 }],
  })
  const mid = pose(box, 1)
  assert.equal(mid.width, 250)
  assert.equal(mid.height, 100)
  const [a, b] = splitClip(box, 1)
  assert.deepEqual(pose(a, 1), pose(b, 0))
  assert.throws(
    () =>
      validate(
        { ...blank, layers: [{ ...box, keys: [{ t: 1, height: -1 }] }] },
        { noVoice: true },
      ),
    /dimensions/,
  )
})
test('motion reel carries the waveform and portraits across edits', async () => {
  const { atomReel } = await import('./api.js')
  const { layers } = atomReel({ withSound: false })
  assert.ok(!layers.some((l) => l.type === 'Audio'))
  const bars = layers.filter((l) => l.text === 'Bar')
  for (const [i, bar] of bars.entries()) {
    const before = layers.find((l) => l.text === 'Level ' + (i + 1))
    assert.deepEqual(pose(before, 4), pose(bar, 0))
    assert.ok(new Set(bar.keys.map((k) => k.height)).size > 20)
  }
  const people = layers.filter((l) => l.text.startsWith('Profile '))
  assert.equal(people.length, 12)
  for (const person of people.filter((l) => l.start === 8)) {
    const next = people.find((l) => l.start === 12 && l.text === person.text)
    assert.equal(person.src, next.src)
    assert.deepEqual(pose(person, 4), pose(next, 0))
  }
  for (let f = 0; f < 240; f++) {
    const points = people
      .filter((l) => l.start === (f < 120 ? 8 : 12))
      .map((l) => pose(l, (f % 120) / 30))
    points.forEach((a, i) => {
      for (const b of points.slice(i + 1))
        if (a.opacity * b.opacity > 0.35)
          assert.ok(
            Math.hypot(a.x - b.x, a.y - b.y) >= 68 * (a.scale + b.scale),
            'Portrait collision at ' + f,
          )
    })
  }
})
test('library isolates projects and restricts reusable copies to reviewed art and effects', async () => {
  const { importAsset, listAssets, mediaClip, shareAsset } =
    await import('./api.js')
  const { copyAssets } = await import('./asset-library.js')
  const { assetKind, canShare } = await import('./asset-refs.js')
  const root = process.cwd()
  const path = await import('node:path')
  fs.mkdirSync('studio/system/cache', { recursive: true })
  const work = fs.mkdtempSync(
    path.resolve('studio/system/cache', 'library-test-'),
  )
  const source = path.resolve('assets/effects/nova-fx-click.wav')
  try {
    process.chdir(work)
    const scope = 'alpha'
    fs.writeFileSync(
      'pin.svg',
      '<svg xmlns="http://www.w3.org/2000/svg"><circle r="4"/></svg>',
    )
    const pic = mediaClip('pin.svg', { scope })
    const fx = mediaClip(source, { scope, bus: 'Effects' })
    const spoken = layer('Audio', 0, {
      bus: 'Voice',
      src: importAsset(source, { scope, bus: 'Voice' }),
    })
    const project = { ...blank, assetScope: scope, layers: [pic, fx, spoken] }
    assert.equal(validate(project).files, 3)
    assert.ok(listAssets('alpha').includes(pic.art))
    assert.deepEqual(listAssets('beta'), [])
    assert.throws(
      () => validate({ ...project, assetScope: 'beta' }),
      /invalid public/,
    )
    assert.throws(() => importAsset(spoken.src, { scope: 'beta' }))
    assert.throws(() => shareAsset(project, spoken.id), /Voice/)
    assert.equal(canShare(project, { ...spoken, bus: 'Effects' }), false)
    assert.equal(
      canShare({ ...project, layers: [fx, { ...fx, bus: 'Bed' }] }, fx),
      false,
    )
    for (const src of [
      'private/beta/a.svg',
      'assets/visuals/voice.mp3',
      'assets/effects/song.mp4',
      'assets/../pin.svg',
      '../secret.png',
      'private/alpha/../x.png',
      'private/alpha/a\\b.svg',
    ])
      assert.equal(assetKind(src, scope), null)
    const { withBackgroundMusic, musicClips } = await import('./api.js')
    const { analyzeVoices } = await import('./voice-activity.js')
    const scored = withBackgroundMusic(project, source, { max: 0.28 })
    const track = musicClips(scored)[0]
    assert.equal(track.duration, project.seconds)
    assert.match(track.src, /^projects\/alpha\/assets\/bed-/)
    assert.equal(scored.mix.Bed, 0.28)
    assert.equal(mediaClip(track.src, { scope }).bus, 'Bed')
    assert.throws(() => shareAsset(scored, track.id))
    assert.throws(
      () => validate({ ...scored, mix: { Bed: 1.2 } }),
      /music maximum/,
    )
    assert.ok((await analyzeVoices([spoken.src], scope))[spoken.src].length)
    const copy = shareAsset(project, pic.id)
    assert.ok(copy.startsWith('assets/visuals/'))
    assert.equal(shareAsset(project, pic.id), copy)
    assert.equal(
      fs.readFileSync(copy, 'utf8'),
      fs.readFileSync(pic.art, 'utf8'),
    )
    const effect = shareAsset(project, fx.id)
    assert.ok(effect.startsWith('assets/effects/'))
    assert.equal(mediaClip(effect, { scope: 'beta' }).bus, 'Effects')
    assert.deepEqual(listAssets('beta').sort(), [copy, effect].sort())
    copyAssets(project, 'packed')
    assert.ok(fs.existsSync('packed/assets/' + path.basename(spoken.src)))
    assert.ok(!fs.existsSync('packed/public/' + spoken.src))
    assert.ok(fs.existsSync(spoken.src))
    const { snapshot } = await import('./asset-library.js')
    const { assetPath, projectId } = await import('./asset-store.js')
    assert.equal(projectId('projects/alpha/main.js'), 'alpha')
    assert.equal(projectId('projects/alpha/exports/take/project.json'), 'alpha')
    assert.equal(
      assetPath('private/alpha/' + path.basename(spoken.src), scope),
      spoken.src,
    )
    const frozen = {
      ...project,
      layers: [...project.layers, { ...pic, id: 'local-copy', art: copy }],
    }
    snapshot(frozen)
    fs.renameSync(copy, copy + '.unused')
    assert.equal(assetPath(copy, scope), 'projects/alpha/' + copy)
    validate(frozen)
    assert.throws(() => assetPath(spoken.src, 'beta'))
  } finally {
    process.chdir(root)
    if (
      path.dirname(work) === path.resolve('studio/system/cache') &&
      path.basename(work).startsWith('library-test-')
    )
      fs.rmSync(work, { recursive: true, force: true })
  }
})

import { interfaceReel, interfaceScene, interfaceScenes } from './api.js'
test('interface sequence retimes independent layers and keeps effects inside the edit', () => {
  const reel = interfaceReel()
  assert.equal(validate(reel, { noVoice: true }).seconds, 337 / 30)
  assert.ok(assets(reel).includes('assets/visuals/westminster-dusk.jpg'))
  assert.ok(
    reel.layers
      .filter((l) => l.type === 'Audio')
      .every((l) => l.bus === 'Effects'),
  )
  for (const name of Object.keys(interfaceScenes)) {
    for (const duration of [1.5, 6]) {
      const layers = interfaceScene(name, 2, { duration })
      validate({ ...blank, seconds: 2 + duration, layers }, { noVoice: true })
      for (const l of layers) {
        assert.ok(l.start >= 2)
        assert.ok(
          l.keys.every(
            (k, i) =>
              k.t <= l.duration + 0.00001 && (!i || k.t > l.keys[i - 1].t),
          ),
        )
      }
    }
  }
  const clean = interfaceReel({
    withSound: false,
    backdrop: false,
    photo: 'nova-catalog.png',
  })
  assert.deepEqual(assets(clean), ['nova-catalog.png'])
  assert.ok(!clean.layers.some((l) => l.text === 'Backdrop'))
  assert.throws(() => interfaceScene('Unknown'))
  assert.throws(() => interfaceScene('Calendar', 0, { day: '32' }))
})
test('the resize cursor follows the moving left edge and the call tray joins the dock', () => {
  const dock = interfaceScene('Gallery')
  const photo = dock.find((l) => l.text === 'Gallery photo')
  const handle = dock.find((l) => l.glyph === 'Horizontal')
  const at = (l, f) => pose(l, f / 30 - l.start)
  for (let f = 119; f < 145; f++) {
    const rect = at(photo, f)
    assert.ok(Math.abs(rect.x - rect.width / 2 - at(handle, f).x) < 0.001)
  }
  const tray = interfaceScene('Call').find((l) => l.text === 'Call tray')
  assert.deepEqual(
    at(tray, 95),
    at(
      dock.find((l) => l.text === 'App dock'),
      0,
    ),
  )
  assert.equal(
    at(
      dock.find((l) => l.glyph === 'Music'),
      34,
    ).hot,
    1,
  )
})
test('tile and control validation checks keyed fields, image type and glyph', () => {
  for (const l of [
    layer('Tile', 0, { art: 'assets/effects/nova-fx-pop.wav' }),
    layer('Tile', 0, { keys: [{ t: 1, radius: -1 }] }),
    layer('Control', 0, { glyph: 'invalid' }),
    layer('Control', 0, { keys: [{ t: 1, hot: 2 }] }),
  ]) {
    assert.throws(
      () => validate({ ...blank, layers: [l] }, { noVoice: true }),
      /Invalid (tile|control)/,
    )
  }
})

test('shared sticker sheet provides 49 independent transparent image layers', async () => {
  const { socialIcons, socialIcon, listAssets } = await import('./api.js')
  const ids = Object.keys(socialIcons)
  const layers = ids.map((id) => socialIcon(id))
  assert.equal(ids.length, 49)
  assert.equal(validate({ ...blank, layers }, { noVoice: true }).files, 49)
  const library = new Set(listAssets())
  const guide = fs.readFileSync(
    'skill/guides/nova-explainer/references/social-icons.md',
    'utf8',
  )
  for (const clip of layers) {
    assert.ok(library.has(clip.src))
    assert.ok(guide.includes(clip.src.split('/').at(-1)))
    const png = fs.readFileSync(clip.src)
    assert.deepEqual(
      [png.readUInt32BE(16), png.readUInt32BE(20), png[25]],
      [160, 160, 6],
    )
    assert.equal(clip.radius, 0)
    assert.equal(clip.width, 160)
  }
  const a = socialIcon('tiktok', 2, { width: 110, effect: 'Pop' })
  assert.equal(a.width, 110)
  assert.equal(a.start, 2)
  assert.notEqual(a.src, socialIcon('tiktok-alt').src)
  assert.notEqual(a.id, socialIcon('tiktok').id)
  assert.throws(() => socialIcon('not-in-sheet'), /Unknown social icon/)
})
test('shared browser preserves each graphic, effect and joint at the playhead', async () => {
  const { sharedEntry, groupMedia } = await import('../motion/shared-media.js')
  const { listAssets, mcpGraphic, mcpGraphics } = await import('./api.js')
  const library = listAssets().map((src) => ({ src }))
  const groups = groupMedia(library)
  assert.equal(groups.get('MCP').length, 8)
  assert.equal(groups.get('Apps').length, 49)
  assert.equal(groups.get('Study').length, 22)
  assert.equal(
    groupMedia(library, 'MCP bridge').get('MCP')[0].src,
    mcpGraphics.usbc.src,
  )
  assert.equal(groupMedia(library, 'MCP', 'Apps').size, 0)
  assert.equal(sharedEntry('private/test/mcp-arch.svg'), undefined)
  const layers = library.flatMap(({ src }) => {
    const item = sharedEntry(src)
    if (!item) return []
    const clip = item.create(1.5)
    assert.equal(clip.start, 1.5)
    assert.equal(clip.art || clip.src, src)
    if (clip.type === 'Audio') assert.equal(clip.bus, 'Effects')
    return [clip]
  })
  assert.equal(new Set(layers.map((l) => l.id)).size, layers.length)
  validate({ ...blank, seconds: 10, layers }, { noVoice: true })
  const head = sharedEntry('assets/visuals/study-left-head.svg').create(0)
  assert.deepEqual([head.pivotX, head.pivotY, head.loop], [59, 84, 'Nod'])
  assert.equal(mcpGraphic('arch', 1).width, 940)
  assert.throws(() => mcpGraphic('constructor', 1))
})

test('app strip keeps icon selection order, click target and package references', async () => {
  const { appStrip, socialIcons } = await import('./api.js')
  const ids = ['gmail', 'discord', 'youtube', 'instagram', 'spotify']
  const strip = appStrip(ids, 2)
  assert.deepEqual([strip.mode, strip.start, strip.duration], ['Apps', 2, 6])
  assert.equal(strip.text.split('\n')[2], 'YouTube')
  assert.deepEqual(
    strip.satellites,
    ids.map((id) => socialIcons[id].src),
  )
  const p = { ...blank, seconds: 8, layers: [strip] }
  validate(p, { noVoice: true })
  assert.deepEqual(new Set(assets(p)), new Set(strip.satellites))
  assert.throws(() => appStrip(ids.slice(1)))
  assert.throws(() => appStrip([...ids.slice(1), 'discord']))
  assert.throws(() => appStrip([...ids.slice(1), 'missing']))
})
