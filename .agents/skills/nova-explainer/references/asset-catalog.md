# Find a reusable asset

Use this guide with the [video recipes](video-recipes.md). Search by object, action or filename. The tables below, the [49 app stickers](social-icons.md#source-order) and the [22 study cutouts](../../../../public/assets/assemblies/study.md) cover the shared library. Each file has one primary entry. Run `node studio.mjs library` to confirm availability and [check the scope](assets.md) before importing anything.

## Choose the control you need

| Goal | How to use it |
| --- | --- |
| Move a file independently | Media → Shared → search by filename. In code use `layer('Image', at, {src, width:160, radius:0, duration:2})`. Give each call its own timing and keys. |
| Put art inside a shot | Use `art` for Vector, Card3D, Product3D or a dashboard screenshot. Use `satellites` for indexed images. Keep labels in the same order. See [layer slots](layers.md). |
| Edit a digit, pointer or bar | Build → Motion parts or Interface motion. Use `atom`, `assemble` or `interfaceScene`. A screenshot cannot expose internal elements. |
| Reuse a motion | Call `reusePart(layer, at)` for a fresh ID. Replace the source with an approved shared or same-project reference. Rebuild position keys if the center changes. |
| Animate one assembled body | Follow the [assembly guide](../../../../public/assets/assemblies/study.md) before using even one piece. Use `vectorScene` to retain placement and joints. |
| Find a missing logo or photo | Check the relevant project's private library. Import approved media there if needed. Preserve the original. See [sharing rules](assets.md). |

Import helpers from `../studio/api.mjs` in a trusted file under projects/. All times are seconds. The path prefix for the visual filenames below is `assets/visuals/`. Leave off `public/`. Use `atom('Name', at, {duration:3})` for a named part. Set `move:null` to suppress its default motion. Keep later foreground layers above earlier background layers.

## MCP graphics

These eight standalone SVGs come from the MCP explainer. Use Media → Shared → MCP or call `mcpGraphic(id, startSeconds, options)` from studio/api.mjs. Each call returns a new Vector with a centered pivot. Override width, position, entrance or loop as needed. The diagram labels are embedded in the SVG. For independent nodes, build a new private version with separate layers.

| File | ID | Use |
| --- | --- | --- |
| mcp-arch.svg | arch | Host, clients and servers. Hold the 940 px diagram steady so the protocol and permissions labels can be read. |
| mcp-emblem.svg | emblem | Blue 440 px topic mark. Use as a central badge or animate a short reveal. |
| mcp-usbc.svg | usbc | Wide 900 px cable and port metaphor. Slide in horizontally. |
| mcp-tangle.svg | tangle | 940 px example of four apps wired directly to three tools. Show before the architecture diagram. |
| mcp-mplusn.svg | mplusn | 940 px illustrative 10 by 10 connector comparison. The percentage applies to this example only. |
| mcp-resources.svg | resources | Blue document for context, 200 px. |
| mcp-tools.svg | tools | Green wrench for actions, 200 px. |
| mcp-prompts.svg | prompts | Orange bubble for reusable instructions, 200 px. |

```js
import {blank, mcpGraphic} from '../studio/api.mjs'
const layers = ['resources','tools','prompts'].map((id,i) =>
  mcpGraphic(id,i*.2,{x:250+290*i,y:960,effect:'Pop',duration:4-i*.2}))
export default {...blank,seconds:4,layers}
```

## Backgrounds and accents

| File | Atom | Use |
| --- | --- | --- |
| parts-mist.svg | Mist | Pale blue tutorial field. Place first with effect and exit set to None for a continuous background. |
| parts-bloom.svg | Bloom | Pink and violet gradient behind the profile orbit or white feedback cards. |
| nova-aurora.svg | Aurora | Full-canvas color wash. Keep foreground labels high contrast. |
| nova-ring.svg | Ring | Guide behind orbiting objects. Match its center to the orbit center. |
| fuji-dawn.png | Tile | Generated Japanese mountain and lake at sunrise. Use as mountain in [Travel app](video-recipes.md#agent-motion). |
| tokyo-lanterns.png | Tile | Generated street at twilight. Use as night in [Travel app](video-recipes.md#agent-motion) and animate width, height and radius to fill the screen. |
| relay-globe.svg | Image | Standalone network globe. Rotate around its center under independent text badges as in [Orbit](video-recipes.md#saas-motion). Stylized geography only. |
| nova-sphere.svg | Sphere | Floating decoration. Crop at a corner to leave room for a heading. |
| parts-core.svg | Hub | Central survey or topic orb. Add its short label on a separate layer. |
| parts-blade.svg | Spark | Small accent on a reveal. Rotate or pulse briefly beside the target. |
| parts-sun.svg | Pearl | Small depth accent. Offset its float phase from nearby spheres. |

## Tutorial and interface artwork

| File | Atom | Use |
| --- | --- | --- |
| parts-peak.svg | Landscape | Image preview inside a tutorial panel. Swap the source for a project image at the same aspect ratio. |
| parts-cuts.svg | Trim | Edit action on a timeline. Pair with a click and a visible segment change. |
| parts-arrow.svg | Cursor | Independent illustration. Key position and compress on click. For a working tip or resize handle use a Control instead. |
| parts-tick.svg | Approved | Confirmation after a press. Pop it in with a short hold. |
| parts-mic.svg | Microphone | Voice input indicator above a waveform. Supply real speech separately. |
| parts-signal.svg | Signal | Signal graphic. Pulse on activity or place next to a status label. |
| parts-mark.svg | Meter | Compact mark and fallback when the local Flow portrait is absent. |
| westminster-dusk.jpg | Gallery photo | `interfaceScene('Gallery', at, {photo:'assets/visuals/westminster-dusk.jpg'})`. Review cropping at both widths. [Photo credit](../../../../public/assets/README.md). |

Use the editable shapes `Panel`, `Track`, `Segment`, `Playhead`, `Bar` and `Dot` for geometry. Use `Badge`, `Word`, `Label`, `Avatar` and `Button` for live text. These atoms are drawn by Nova. Choose `assemble('Timeline', at)` for synchronized edits or `assemble('Waveform', at)` for individually keyed bars. See [motion parts](parts.md).

## People and stickers

Use stable slots in both Profiles and Feedback so each person lands on the corresponding card. The six illustrated faces are interchangeable. To make one independent layer use `atom('Portrait', at, {src:portraits[2], duration:3})`. The default is slot 0.

| File | Atom | Slot |
| --- | --- | --- |
| parts-face0.svg | Portrait | 0 |
| parts-face1.svg | Portrait | 1 |
| parts-face2.svg | Portrait | 2 |
| parts-face3.svg | Portrait | 3 |
| parts-face4.svg | Portrait | 4 |
| parts-face5.svg | Portrait | 5 |

```js
const portraits = Array.from({length:6}, (_,i) => 'assets/visuals/parts-face' + i + '.svg')
const layers = ['Profiles','Feedback'].flatMap((name,i) =>
  assemble(name, i*4, {duration:4, linked:true, portraits}))
```

For the violet illustration see [every piece, pivot and stacking position](../../../../public/assets/assemblies/study.md). Strip `study-` and `.svg` for the ID. For example `vectorPart('right-head', 0, {duration:4, loop:'Nod'})` retains the neck pivot. Use `vectorScene(0,{group:'right',duration:4,words:false,effects:false})` for the seated person. The city group supplies the distant reader and towers. Keep the large words separate. Follow [SVG motion](../../nova-svg-motion/SKILL.md) for extraction and retiming.

For individual apps use `socialIcon('youtube', at, {width:128,duration:3})`. For embedded art use `socialIcons.youtube.src`. Each [sticker entry](social-icons.md#source-order) gives the ID, label and exact PNG. See the [selection example](video-recipes.md#combine-two-techniques) to turn one tile into an independent layer.

## Nonverbal effects

Use `sound('click', at, .16)` on Effects. The filename prefix is `assets/effects/`. Align the attack to the visible action. Allow the tail to finish inside the film. Check existing demo cues before adding another. Start quietly and listen with narration.

| File | Cue | Seconds | Trigger |
| --- | --- | --- | --- |
| nova-fx-click.wav | click | 0.13 | Pointer compresses on a target |
| nova-fx-pop.wav | pop | 0.24 | Bubble arrives or a badge appears |
| nova-fx-type.wav | type | 1.2 | Composer begins filling |
| nova-fx-sweep.wav | sweep | 0.56 | Camera accelerates or a panel crosses the frame |
| nova-fx-notify.wav | notify | 0.82 | Reply or status arrives |
| nova-fx-stamp.wav | stamp | 0.38 | Final decision lands |
| nova-fx-rush.wav | rush | 1.6 | Many messages enter together |
| nova-fx-lock.wav | lock | 0.33 | Protected state or edit locks into place |

Keep narration on Voice and authorized music on Bed in the project. Preserve the maximum and automatic ducking when replacing the bed. See [audio](voice.md). No shared voice or music.

## Other local visual inputs

- `nova-catalog.png` at the public root is the default 3 × 2 Catalog sheet. Supply six separate pictures through `satellites` to change the products. Keep names, prices and slots aligned.
- `flow-portrait.png` at the public root is optional personal artwork. Use it only for the user's branded ending. Check the resolved Flow art before promising the portrait. See [ending timing](video-recipes.md#still-images-and-the-ending).
- Dashboard sample charts, product props, interface glyphs and vector words are drawn at render time. Use [inventory](inventory.md) for their controls. Look for project-specific assets only in the relevant project. Keep private filenames and media out of the shared catalog.

## Local fonts in public/fonts

- AbhayaLibre-Bold.ttf — Abhaya Libre (AbhayaLibre.txt)
- AbrilFatface-Regular.ttf — Abril Fatface (AbrilFatface.txt)
- AlfaSlabOne-Regular.ttf — Alfa Slab One (AlfaSlabOne.txt)
- Anton-Regular.ttf — Anton (Anton.txt)
- ArchivoBlack-Regular.ttf — Archivo Black (ArchivoBlack.txt)
- Bangers-Regular.ttf — Bangers (Bangers.txt)
- BebasNeue-Regular.ttf — Bebas Neue (BebasNeue.txt)
- BlackOpsOne-Regular.ttf — Black Ops One (BlackOpsOne.txt)
- BowlbyOne-Regular.ttf — Bowlby One (BowlbyOne.txt)
- Chewy-Regular.ttf — Chewy (Chewy.txt)
- GemunuLibre-Bold.ttf — Gemunu Libre (GemunuLibre.txt)
- GreatVibes-Regular.ttf — Great Vibes (GreatVibes.txt)
- Inter.ttf — Inter (Inter.txt)
- Kalam-Bold.ttf — Kalam (Kalam.txt)
- Kanit-Bold.ttf — Kanit (Kanit.txt)
- LilitaOne-Regular.ttf — Lilita One (LilitaOne.txt)
- Lobster-Regular.ttf — Lobster (Lobster.txt)
- LuckiestGuy-Regular.ttf — Luckiest Guy (LuckiestGuy.txt)
- Maname-Regular.ttf — Maname (Maname.txt)
- Monoton-Regular.ttf — Monoton (Monoton.txt)
- Montserrat.ttf — Montserrat (Montserrat.txt)
- NotoSansSinhala.ttf — Noto Sans Sinhala (NotoSansSinhala.txt)
- NotoSerifSinhala.ttf — Noto Serif Sinhala (NotoSerifSinhala.txt)
- Oswald.ttf — Oswald (Oswald.txt)
- Pacifico-Regular.ttf — Pacifico (Pacifico.txt)
- PaytoneOne-Regular.ttf — Paytone One (PaytoneOne.txt)
- PermanentMarker-Regular.ttf — Permanent Marker (PermanentMarker.txt)
- PlayfairDisplay.ttf — Playfair Display (PlayfairDisplay.txt)
- Poppins-Bold.ttf — Poppins (Poppins.txt)
- PressStart2P-Regular.ttf — Press Start 2P (PressStart2P.txt)
- Righteous-Regular.ttf — Righteous (Righteous.txt)
- RussoOne-Regular.ttf — Russo One (RussoOne.txt)
- Satisfy-Regular.ttf — Satisfy (Satisfy.txt)
- Shrikhand-Regular.ttf — Shrikhand (Shrikhand.txt)
- SpecialElite-Regular.ttf — Special Elite (SpecialElite.txt)
- Staatliches-Regular.ttf — Staatliches (Staatliches.txt)
- StickNoBills-Bold.ttf — Stick No Bills (StickNoBills.txt)
- TitanOne-Regular.ttf — Titan One (TitanOne.txt)
- Yaldevi-Bold.ttf — Yaldevi (Yaldevi.txt)
