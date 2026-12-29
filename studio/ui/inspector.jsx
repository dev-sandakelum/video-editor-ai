import { fonts } from '../system/fonts.js'
import { controlGlyphs } from '../system/model.js'
import { moves, motionKeys } from '../motion/atoms.js'
import React from 'react'
import {
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Diamond,
  X,
  SlidersHorizontal,
  Volume2,
  Focus,
} from 'lucide-react'
import {
  poseFields,
  productShots,
  cardFaces,
  pose,
  round,
  screen,
  sound,
  quickSounds,
  graphicTypes,
} from '../system/model.js'
import { icons } from '../motion/graphics.jsx'
import { panels, modes } from '../motion/dashboard.js'
import { loops } from '../motion/vector-motion.js'
import { Tool, labels } from './library.jsx'
const captions = {
  hot: 'Hot',
  shade: 'Shade',
  rows: 'Rows',
  columns: 'Columns',
  gap: 'Gap · px',
  tilt: 'Tilt °',
  zoom: 'Zoom',
  pivotX: 'Pivot X %',
  pivotY: 'Pivot Y %',
  period: 'Loop · s',
  amount: 'Amount',
  yaw: 'Yaw °',
  pitch: 'Pitch °',
  depth: 'Depth',
  perspective: 'Lens · px',
  clickAt: 'Click · s',
  phase: 'Start phase',
  cycle: 'Cycle · s',
  x: 'X',
  y: 'Y',
  size: 'Text size',
  pad: 'Padding',
  radius: 'Corners',
  panX: 'Crop X %',
  panY: 'Crop Y %',
  fadeIn: 'Fade in · s',
  fadeOut: 'Fade out · s',
  duration: 'Length · s',
  start: 'Start · s',
  offset: 'Trim · s',
  opacity: 'Opacity',
  count: 'Bubbles',
  scale: 'Scale',
  blur: 'Blur · px',
  speed: 'Speed',
  angle: 'Angle °',
  group: 'Words',
  from: 'From',
  to: 'To',
  width: 'Width',
  height: 'Height',
}
const options = {
  Product3D:
    'Set the brand, title and button on separate lines. Outro uses the brand and tagline.',
  Card3D:
    'Set the title and optional subtitle. Use a picture to replace the face.',
  Pointer: 'Enter a name or leave empty. Key X and Y to guide the pointer tip.',
  Chat: 'First line is the name. One message per line. Start outgoing messages with >.',
  Orbit: 'One caption per satellite, up to ten.',
  Delivery: 'Three lines: title, delivery details and button.',
  Router: 'One destination per line, up to three.',
  Focus:
    'Place over lower layers. Blur is a visual effect, not secure redaction.',
  Camera:
    'X and Y set the camera center. Scale above 1 zooms in. Pinned layers stay still.',
  Documents:
    'The stack turns into tiles and then particles. Adjust Speed or Length to see all phases.',
}
export function Inspector({
  share,
  savePart,
  audioMode,
  l,
  p,
  time,
  patch,
  change,
  insert,
  media,
  assets,
  run,
  post,
  seek,
  select,
  split,
}) {
  const color = (k, name, def = '#ffffff') => (
    <label>
      {name}
      <input
        type="color"
        value={/^#[0-9a-f]{6}$/i.test(l?.[k]) ? l[k] : def}
        onChange={(e) => patch({ [k]: e.target.value })}
      />
    </label>
  )
  const check = (k, name, def = false) => (
    <label>
      {name}
      <input
        type="checkbox"
        checked={l[k] ?? def}
        onChange={(e) => patch({ [k]: e.target.checked })}
      />
    </label>
  )
  const canvas = (
    <>
      <h3>Canvas</h3>
      <label>
        Length · seconds
        <input
          type="number"
          min="1"
          value={p.seconds}
          onChange={(e) => change({ seconds: Math.max(1, +e.target.value) })}
        />
      </label>
      <label>
        Background
        <input
          type="color"
          value={p.bg}
          onChange={(e) => change({ bg: e.target.value })}
        />
      </label>
      <label>
        Grid dots
        <input
          type="checkbox"
          checked={!!p.dots}
          onChange={() => change({ dots: !p.dots })}
        />
      </label>
    </>
  )
  if (!l)
    return (
      <aside className="inspector scroll">
        <h2>
          <SlidersHorizontal size={18} />
          Inspector
        </h2>
        {canvas}
        <div className="hint">
          <Focus size={20} />
          <b>Canvas tips</b>
          <p>
            Drag a layer to position it. Trim its edges on the timeline to
            adjust timing.
          </p>
          <p>Select a clip to edit its appearance and motion.</p>
        </div>
      </aside>
    )
  const t = round(time - l.start),
    live = pose(l, t)
  const atKey = (k) => Math.abs(k.t - t) < 0.016
  const camera = l.type === 'Camera',
    audio = l.type === 'Audio',
    pic = ['Image', 'Video'].includes(l.type),
    graphic = graphicTypes.includes(l.type),
    focus = l.type === 'Focus',
    glow = l.type === 'Glow'
  const title = labels[l.type] || l.type
  function number(key, min = -5000, step = 1, max = 99999, def = 0) {
    const value = +(
      poseFields(l).includes(key) ? live[key] : (l[key] ?? def)
    ).toFixed(3)
    return (
      <label key={key}>
        {captions[key] || key}
        <input
          type="number"
          key={l.id + key + value}
          min={min}
          max={max}
          step={step}
          defaultValue={value}
          onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
          onBlur={(e) => {
            const v = Math.min(max, Math.max(min, +e.target.value))
            if (v !== value) patch({ [key]: v })
            else e.target.value = value
          }}
        />
      </label>
    )
  }
  function menu(k, name, list, def = list[0]) {
    return (
      <label>
        {name}
        <select
          value={l[k] ?? def}
          onChange={(e) => patch({ [k]: e.target.value })}
        >
          {list.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
    )
  }
  function picturePicker(label, index) {
    const value = index == null ? l.art : l.satellites?.[index]
    return (
      <label key={label}>
        {label}
        <select
          value={value || ''}
          onChange={(e) => {
            const art = e.target.value
            if (index == null) return patch({ art })
            const satellites = [...(l.satellites || [])]
            satellites[index] = art
            patch({ satellites })
          }}
        >
          {l.type !== 'Flow' && (
            <option value="">
              {['Catalog', 'Dashboard'].includes(l.type)
                ? 'Sample'
                : l.type === 'Vector'
                  ? 'Editable word'
                  : 'Vector'}
            </option>
          )}
          {assets
            .filter(
              (a) =>
                a.type === 'Image' &&
                (l.type !== 'Vector' || /\.svg$/i.test(a.src)),
            )
            .map((a) => (
              <option key={a.src} value={a.src}>
                {a.name}
              </option>
            ))}
        </select>
      </label>
    )
  }
  function reorder(dir) {
    const layers = p.layers.slice(),
      i = layers.indexOf(l)
    layers.splice(i, 1)
    layers.splice(Math.max(0, i + dir), 0, l)
    change({ layers })
  }
  const editableText =
    !l.src &&
    !camera &&
    !glow &&
    !focus &&
    !['Box', 'Icon', 'Control', 'Tile'].includes(l.type)
  return (
    <aside className="inspector scroll">
      <h2>
        <Tool type={l.type} size={19} />
        {title}
        <button title="Canvas settings" onClick={() => select(null)}>
          <X size={16} />
        </button>
      </h2>
      {share && (
        <button className="wide" onClick={share}>
          Copy to shared assets
        </button>
      )}
      <button className="wide" onClick={savePart}>
        Save reusable part
      </button>
      <div className="actions">
        <button title="Move forward" onClick={() => reorder(1)}>
          <ChevronUp size={16} />
        </button>
        <button title="Move backward" onClick={() => reorder(-1)}>
          <ChevronDown size={16} />
        </button>
        <button
          title="Duplicate layer"
          onClick={() => insert([{ ...l, id: crypto.randomUUID() }])}
        >
          <Copy size={15} />
        </button>
        <button onClick={() => patch({ hidden: !l.hidden })}>
          {l.hidden ? 'Show' : 'Hide'}
        </button>
        <button
          title="Delete layer"
          onClick={() => {
            change({ layers: p.layers.filter((q) => q !== l) })
            select(null)
          }}
        >
          <Trash2 size={15} />
        </button>
      </div>
      {options[l.type] && <p>{options[l.type]}</p>}
      {l.type === 'Dashboard' && (
        <>
          {menu('mode', 'Motion', modes)}
          {l.mode !== 'Apps' && picturePicker('Dashboard')}
          {l.mode === 'Apps' ? (
            <p>
              One app name per line. Replace Dashboard in the text field. The
              cursor selects the third app.
            </p>
          ) : (
            <>
              {l.mode === 'Connect' && (
                <p>
                  Use three lines for the three phrases. Logos float around them
                  before the dashboard opens.
                </p>
              )}
              {l.mode === 'Folder' && (
                <p>
                  Use three lines for the opening words, then one for the folder
                  and one for the prompt.
                </p>
              )}
              <p>
                Choose a screenshot and align the rows and columns with its
                panels. Set both to 1 for a single image.
              </p>
            </>
          )}
          <div className="grid">
            {!l.regions?.length && number('columns', 1, 1, 6)}
            {!l.regions?.length && number('rows', 1, 1, 6)}
            {number('tilt', -45, 1, 45)}
            {number('zoom', 0.5, 0.05, 2)}
            {number('gap', 0, 1, 40)}
          </div>
          <details>
            <summary>
              {['Connect', 'Apps'].includes(l.mode)
                ? 'App icons'
                : 'Panel images'}
            </summary>
            {l.mode === 'Connect' || l.mode === 'Apps'
              ? Array.from(
                  {
                    length:
                      l.mode === 'Connect'
                        ? 6
                        : l.text === 'Dashboard'
                          ? 9
                          : l.text.split('\n').length,
                  },
                  (_, i) => picturePicker('Icon ' + (i + 1), i),
                )
              : panels(l).map((_, i) => picturePicker('Panel ' + (i + 1), i))}
          </details>
        </>
      )}
      {l.type === 'Flow' && (
        <>
          {picturePicker('Portrait')}
          {number('size', 1)}
        </>
      )}
      {l.type === 'Control' && (
        <>
          {menu('glyph', 'Control', controlGlyphs)}
          {color('accent', 'Active color')}
          {number('hot', 0, 0.05, 1)}
          <p>
            Key Hot from 0 to 1 to highlight the control. Arrow X and Y locate
            its tip.
          </p>
        </>
      )}
      {l.type === 'Tile' && (
        <>
          {picturePicker('Cover image')}
          {number('shade', 0, 0.05, 1)}
          <div className="grid">
            {number('panX', 0, 1, 100)}
            {number('panY', 0, 1, 100)}
          </div>
          <p>Key width, height and radius to reshape the tile.</p>
        </>
      )}
      {l.type === 'Vector' && (
        <>
          {picturePicker('SVG file')}
          <p>
            {l.art
              ? 'Use the text field to rename this part.'
              : 'One word or phrase. Width fits the text.'}
          </p>
          {!l.art && number('size', 1)}
          {menu('loop', 'Motion', loops)}
          <div className="grid">
            {number('pivotX', 0, 1, 100)}
            {number('pivotY', 0, 1, 100)}
            {l.loop !== 'Still' && (
              <>
                {number('period', 0.1, 0.1)}
                {number('phase', 0, 0.05, 1)}
                {l.loop !== 'Spin' && number('amount', 0, 0.5, 99)}
              </>
            )}
          </div>
          <p>
            Pivot is measured from the top left. Amount uses degrees for nods
            and taps, pixels for float and percent for breathe or pulse.
          </p>
        </>
      )}
      {l.type === 'Product3D' && (
        <>
          {menu('shot', 'Shot', productShots)}
          {color('backdrop', 'Backdrop')}
          {check('environment', 'Show set')}
          {check('motion', 'Auto motion')}
          <div className="grid">
            {number('phase', 0, 0.01, 1)}
            {number('cycle', 0, 0.1)}
          </div>
          <p>
            Phase goes from 0 to 1. Turn off auto motion to hold that pose. A
            zero cycle fits the clip.
          </p>
          {['Desktop', 'Phone', 'Gallery', 'Desk'].includes(l.shot) &&
            check('details', l.shot === 'Desk' ? 'Show dock' : 'Glass orbs')}
          {picturePicker(l.shot === 'Outro' ? 'Logo' : 'Screen image')}
          {['Phone', 'Desk'].includes(l.shot) && picturePicker('Portrait', 1)}
          {l.shot === 'Phone' && picturePicker('Landscape', 2)}
          {!['Gallery', 'Outro'].includes(l.shot) &&
            picturePicker('Brand mark', 0)}
        </>
      )}
      {l.type === 'Card3D' && (
        <>
          {menu('face', 'Design', cardFaces)}
          {picturePicker('Card image')}
        </>
      )}
      {l.type === 'Pointer' && number('clickAt', -5, 0.05)}
      {l.type === 'Catalog' && (
        <>
          <p>
            Title first, then six lines of Name | Price. Set discount to zero
            for fixed prices.
          </p>
          {number('discount', 0, 1, 100)}
          <details>
            <summary>Product images</summary>
            {Array.from({ length: 6 }, (_, i) =>
              picturePicker('Product ' + (i + 1), i),
            )}
          </details>
        </>
      )}
      {editableText && (
        <textarea
          aria-label="Layer text"
          rows={graphic ? 4 : 2}
          value={l.text}
          onChange={(e) => patch({ text: e.target.value })}
        />
      )}
      {l.type === 'Text' && (
        <details>
          <summary>Typography</summary>
          {number('tracking', -25, 0.5, 40)}
          {number('weight', 100, 100, 900, 600)}
          {check('gradient', 'Gradient text')}
          {l.gradient && color('endColor', 'End color', '#74b9ff')}
        </details>
      )}
      {l.src && <p className="filename">{l.text}</p>}
      {['Orbit', 'Chat', 'Icon', 'Router'].includes(l.type) &&
        menu('icon', 'Icon', Object.keys(icons))}
      {['Orbit', 'Chat', 'Icon', 'Router', 'Delivery'].includes(l.type) &&
        picturePicker(l.type === 'Delivery' ? 'Map image' : 'Image')}
      {l.type === 'Orbit' && (
        <details>
          <summary>Satellite images</summary>
          {l.text
            .split('\n')
            .filter(Boolean)
            .slice(0, 10)
            .map((_, i) => picturePicker('Badge ' + (i + 1), i))}
        </details>
      )}
      <div className="grid">
        {number('start', 0, 0.1)}
        {number('duration', 1 / 30, 0.1)}
      </div>
      {pic && (
        <>
          {menu('fit', 'Frame', ['Natural', 'Cover', 'Contain'])}
          {l.fit && l.fit !== 'Natural' && (
            <div className="grid">
              {number('height', 1)}
              {number('panX', 0, 1, 100, 50)}
              {number('panY', 0, 1, 100, 50)}
            </div>
          )}
        </>
      )}
      {graphic &&
        !['Icon', 'Pointer', 'Vector', 'Flow', 'Tile', 'Control'].includes(
          l.type,
        ) && (
          <div className="grid">
            {l.type !== 'Delivery' && number('speed', 0.1, 0.1, 8, 1)}
            {l.type === 'Storm' && number('count', 1, 1, 80)}
            {l.type === 'Counter' && (
              <>
                {number('from', -1e8, 1, 1e8)}
                {number('to', -1e8, 1, 1e8)}
                {['prefix', 'suffix'].map((k) => (
                  <label key={k}>
                    {k}
                    <input
                      value={l[k]}
                      onChange={(e) => patch({ [k]: e.target.value })}
                    />
                  </label>
                ))}
              </>
            )}
          </div>
        )}
      {quickSounds[l.type] && (
        <button
          className="wide"
          onClick={() =>
            insert([
              sound(
                quickSounds[l.type],
                l.start + Math.max(0, l.clickAt || 0),
                0.31,
              ),
            ])
          }
        >
          <Volume2 size={15} />
          Add matching sound
        </button>
      )}
      {!audio && (
        <>
          {(l.type === 'Card3D' ||
            (l.type === 'Product3D' && l.shot !== 'Outro')) && (
            <>
              <h3>3D perspective</h3>
              <div className="grid">
                {number('yaw', -1440, 1, 1440)}
                {number('pitch', -1440, 1, 1440)}
                {number('depth', -2500, 10, l.perspective - 1000)}
                {number(
                  'perspective',
                  Math.max(
                    1200,
                    1000 + l.depth,
                    ...l.keys.map((k) => 1000 + (k.depth || 0)),
                  ),
                  50,
                  6000,
                )}
              </div>
              <p>
                Key yaw, pitch and depth to move in 3D. Positive depth moves
                closer.
              </p>
            </>
          )}
          <h3>{camera ? 'Lens' : 'Transform'}</h3>
          <div className="grid">
            {number('x')}
            {number('y')}
            {number('scale', 0.01, 0.1, 15)}
            {number('angle')}
            {number('blur', 0, 1, 120)}
            {!camera && number('opacity', 0, 0.05, 1)}
            {!camera && number('width', 1)}
            {(focus || glow || l.type === 'Box' || l.type === 'Tile') &&
              number('height', 1)}
            {!camera &&
              !glow &&
              (!graphic ||
                l.type === 'Tile' ||
                l.type === 'Icon' ||
                l.type === 'Counter') &&
              number('radius', 0)}
            {((!graphic && editableText) || l.type === 'Counter') && (
              <>
                {number('size', 1)}
                {number('pad', 0)}
              </>
            )}
            {l.type === 'Caption' && number('group', 1, 1, 6, 3)}
          </div>
          {!camera && check('screen', 'Pin above camera', screen(l))}
          <h3>Animation</h3>
          {!camera && l.type !== 'Audio' && (
            <label>
              Motion
              <select
                value=""
                onChange={(e) => {
                  const move = e.target.value
                  if (
                    !move ||
                    (l.keys.length && !confirm('Replace current motion keys?'))
                  )
                    return
                  patch({
                    keys: move === 'Clear' ? [] : motionKeys(l, move),
                    ease: 'Linear',
                  })
                }}
              >
                <option value="">Apply preset…</option>
                {[...moves, 'Clear'].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
          )}
          {!camera && (
            <>
              {menu('effect', 'In', [
                'None',
                'Pop',
                'Rise',
                'Zoom',
                'Defocus',
                'Fade',
                'Slide',
                'Iris',
                ...(editableText && !graphic ? ['Type'] : []),
              ])}
              {menu('exit', 'Out', [
                'None',
                'Defocus',
                'Fade',
                'Shrink',
                'Lift',
              ])}
            </>
          )}
          {menu('ease', 'Keys', ['Smooth', 'Linear', 'Hold'])}
          <button
            className="wide"
            disabled={t <= 0 || t >= l.duration}
            onClick={() =>
              patch({
                keys: l.keys.some(atKey)
                  ? l.keys.filter((k) => !atKey(k))
                  : [...l.keys, { ...live, t }],
              })
            }
          >
            <Diamond size={14} />
            {l.keys.some(atKey) ? 'Remove key' : 'Key current pose'}
          </button>
          <p>
            Seek inside the clip to add a key. Position, zoom, blur, angle and
            opacity animate between keys.
          </p>
          {l.keys.length > 0 && (
            <div className="keylist">
              <button onClick={() => seek(l.start)}>Start</button>
              {[...l.keys]
                .sort((a, b) => a.t - b.t)
                .map((k) => (
                  <button key={k.t} onClick={() => seek(l.start + k.t)}>
                    {k.t.toFixed(2)}s
                  </button>
                ))}
              <button onClick={() => patch({ keys: [] })}>Clear</button>
            </div>
          )}
          {!camera && (
            <>
              <h3>Appearance</h3>
              {['Text', 'Caption'].includes(l.type) &&
                menu('font', 'Font', ['System', ...Object.keys(fonts)])}
              {!pic &&
                !focus &&
                l.type !== 'Box' &&
                l.type !== 'Tile' &&
                !(l.type === 'Vector' && l.art) &&
                color('color', 'Color')}
              {!graphic &&
                editableText &&
                menu('align', 'Alignment', ['left', 'center', 'right'])}
              {l.type === 'Caption' && (
                <>
                  {color('highlight', 'Highlight', '#dde1ff')}
                  {color('accent', 'Active word', '#1529bf')}
                </>
              )}
              {!glow &&
                (!graphic || ['Icon', 'Counter', 'Tile'].includes(l.type)) && (
                  <>
                    {color('fill', 'Fill')}
                    <button onClick={() => patch({ fill: 'transparent' })}>
                      Clear fill
                    </button>
                    {check('shadow', 'Shadow')}
                  </>
                )}
            </>
          )}
        </>
      )}

      {['Audio', 'Video'].includes(l.type) && (
        <>
          <h3>Audio</h3>
          {menu('bus', 'Channel', ['Media', 'Voice', 'Effects', 'Bed'])}
          <label>
            Gain
            <input
              type="range"
              min="0"
              max="1"
              step=".01"
              value={l.volume}
              onChange={(e) => patch({ volume: +e.target.value })}
            />
            {Math.round(l.volume * 100)}%
          </label>
          <div className="grid">
            {number('offset', 0, 0.1)}
            {number('fadeIn', 0, 0.05)}
            {number('fadeOut', 0, 0.05)}
          </div>
          {l.bus === 'Bed' ? (
            <p>
              Automatic ducking is always on. Set the maximum in Sound →
              Background music.
            </p>
          ) : (
            l.bus !== 'Voice' && check('duck', 'Duck under voice')
          )}
          {l.type === 'Video' && (
            <button
              className="wide"
              onClick={() =>
                run(async () => media(await post('cut', l), 'Video'))
              }
            >
              FFmpeg · cut to copy
            </button>
          )}
          <button
            className="wide"
            onClick={() =>
              run(async () => {
                const words = JSON.parse(await post('whisper', l)).filter(
                  (w) => w.start >= l.offset && w.start < l.offset + l.duration,
                )
                const clips = []
                for (let i = 0; i < words.length; i += 3) {
                  const group = words.slice(i, i + 3),
                    start = group[0].start
                  clips.push(
                    layer('Caption', l.start + start - l.offset, {
                      text: group.map((w) => w.word.trim()).join(' '),
                      duration: Math.max(
                        0.04,
                        Math.min(group.at(-1).end, l.offset + l.duration) -
                          start,
                      ),
                      times: group.map((w) => w.start - start),
                    }),
                  )
                }
                if (!clips.length) throw Error('No words found')
                insert(clips)
              })
            }
          >
            Whisper · add captions
          </button>
        </>
      )}
      {editableText && audioMode === 'external' && (
        <p>External audio only. Import narration in Sound.</p>
      )}
      {editableText && audioMode === 'auto' && (
        <button
          className="wide"
          onClick={() =>
            run(async () =>
              media(
                await post('speak', { text: l.text }),
                'Audio',
                'Narration',
                'Voice',
              ),
            )
          }
        >
          Edge TTS · send to Microsoft
        </button>
      )}
      <details>
        <summary>Canvas settings</summary>
        {canvas}
      </details>
    </aside>
  )
}
