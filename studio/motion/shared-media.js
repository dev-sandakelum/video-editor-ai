import { atoms, atom } from './atoms.js'
import { layer, sound } from '../system/model.js'
import { cues } from './cues.js'
import { dashboard } from './dashboard.js'
import { vectorPart, vectorParts } from './vectors.js'
import { socialIcon, socialIcons } from './social-icons.js'

export const mcpGraphics = Object.fromEntries(
  Object.entries({
    emblem: ['MCP emblem', 440],
    arch: ['Architecture', 940],
    usbc: ['USB-C bridge', 900],
    tangle: ['App connections', 940],
    mplusn: ['Connector count', 940],
    resources: ['Resources', 200],
    tools: ['Tools', 200],
    prompts: ['Prompts', 200],
  }).map(([id, [name, width]]) => [
    id,
    { name, width, src: 'assets/visuals/mcp-' + id + '.svg' },
  ]),
)

export function mcpGraphic(id, start = 0, options = {}) {
  if (!Object.hasOwn(mcpGraphics, id)) throw Error('Unknown MCP graphic')
  const { name, width, src } = mcpGraphics[id]
  return layer('Vector', start, { width, text: name, ...options, art: src })
}

export function appStrip(ids, start = 0, duration = 6) {
  if (
    !Array.isArray(ids) ||
    ids.length !== 5 ||
    new Set(ids).size !== 5 ||
    ids.some((id) => !Object.hasOwn(socialIcons, id))
  )
    throw Error('Choose five different app icons')
  const items = ids.map((id) => socialIcons[id])
  return dashboard('', {
    mode: 'Apps',
    start,
    duration,
    text: items.map((i) => i.name).join('\n'),
    satellites: items.map((i) => i.src),
  })
}

// Resolve by full library reference so a private file with the same basename
// never inherits a shared clip or redirects to another project's artwork.
const catalog = new Map()
function add(src, group, name, create, id) {
  catalog.set(src, { group, name, create, id })
}
for (const [id, { src, name }] of Object.entries(mcpGraphics))
  add(src, 'MCP', name, (at) => mcpGraphic(id, at))
for (const [id, { src, name }] of Object.entries(socialIcons))
  add(src, 'Apps', name, (at) => socialIcon(id, at), id)
for (const { art, name } of vectorParts)
  add(
    art,
    'Study',
    name.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase()),
    (at) => vectorPart(name, at),
  )
for (const [name, [type, props]] of Object.entries(atoms))
  if (type === 'Image') add(props.src, 'Parts', name, (at) => atom(name, at))
for (let i = 1; i < 6; i++) {
  const src = 'assets/visuals/parts-face' + i + '.svg'
  add(src, 'Parts', 'Portrait ' + (i + 1), (at) =>
    atom('Portrait', at, { src, text: 'Portrait ' + (i + 1) }),
  )
}
for (const [key, [name]] of Object.entries(cues))
  add(sound(key, 0).src, 'Effects', name, (at) => sound(key, at, 0.2))
add('assets/visuals/westminster-dusk.jpg', 'Photos', 'Westminster dusk', (at) =>
  layer('Image', at, {
    src: 'assets/visuals/westminster-dusk.jpg',
    text: 'Westminster dusk',
    width: 920,
    duration: 4,
  }),
)

export const sharedEntry = (src) => catalog.get(src)
export function groupMedia(assets, query = '', category = 'All') {
  const groups = new Map()
  const terms = query.toLowerCase().trim().split(/\s+/)
  for (const a of assets) {
    const entry = sharedEntry(a.src)
    const group =
      entry?.group ||
      (a.type === 'Audio'
        ? a.src.startsWith('assets/effects/')
          ? 'Effects'
          : 'Audio'
        : 'Other')
    if (category !== 'All' && group !== category) continue
    const haystack = [group, a.type, a.name, a.src, entry?.name]
      .join(' ')
      .toLowerCase()
    if (!terms.every((term) => haystack.includes(term))) continue
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group).push(a)
  }
  return groups
}
