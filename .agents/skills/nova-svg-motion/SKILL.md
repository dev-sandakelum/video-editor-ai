---
name: nova-svg-motion
description: Draw original layered SVG illustrations, articulate characters around pivots, animate words individually and export separate vector assets in Nova Studio. Use for kinetic posters, editable cutouts and SVG motion requests.
---

# Nova SVG motion

Before adding or changing any shared asset, follow public/assets/README.md. For every new visual, including a single new part, update the asset index. For connected parts, create or update public/assets/assemblies/<set-id>.md with the final filenames, assembly order, positions, pivots and animation example. Read it before reuse. Verify the pose and motion and run npm test before finishing. Only nonverbal sound effects may be shared as audio. Never share voices.


Match earlier footage and stills using [video recipes](../nova-explainer/references/video-recipes.md#still-images-and-the-ending). Choose files and independent layers from the [asset catalog](../nova-explainer/references/asset-catalog.md).

Use the [asset library](../nova-explainer/references/assets.md) for private work and approved reusable copies. Work from the Nova project root. Use [Nova Studio](../nova-explainer/SKILL.md) for production, narration, captions and verification. For a code-only example inspect vectorShowcase() in vectors.mjs. Read study-parts.json to find available pieces, drawing bounds and pivots. The skill also works with new artwork.

## Plan the drawing

1. List what moves. Separate foreground and background, torso, hair behind the face, head with neck, front sleeve with hand, prop, ground shadow and each word. Keep stationary details like the screen logo in the prop. Create an extra layer if a detail needs its own animation.
2. Use one coordinate system to draw the entire pose. Preserve coordinates in every file. Give each piece a tight viewBox with padding for glows and strokes. Use matching width and height, an SVG namespace and local defs for each file. Extend the neck under the collar and the sleeve under the cuff. Draw the far knee behind the laptop and the near leg above it. Check both extremes of the movement.
3. For the violet study, keep the field white and the title near black. Build volume with dark indigo shadows, a violet midtone, a short pale highlight along the lit edge and a low-opacity glow. Blur the distant skyline by 5–8 px. Use subtle texture clipped to the silhouette. Place large words around y=530 and y=1390 on the 1080 × 1920 canvas. Nest the small words in the negative space. Inspect counters, descenders and letter spacing at phone size.
4. Author fresh paths in separate project-private files with unique names. Use the paths and gradient helpers in studio/draw-study.mjs as examples. That generator replaces the bundled study when run. For new art, create a separate generator under projects/ with distinct output names. Keep external resources, scripts and embedded raster snapshots out of the SVGs. Imported files act as a single object. To animate a group inside one file, isolate it with its ancestor transforms and referenced defs in a new SVG.

## Place and animate

Import from ../studio/api.mjs in projects/. svgPart(art,[x,y,w,h],start,options) maps drawing bounds onto the canvas. For all members of a character, use the same originX, originY and unit. The layer center is origin plus unit times the box center. Pivots are percentages of the padded box. For a neck joint at (jx,jy), set pivotX to 100*(jx-x)/w and pivotY to 100*(jy-y)/h. Keep attached parts aligned by applying common travel keys to their own centers. Use Camera for a whole-stage move.

```js
import { blank, vectorScene, layer } from '../studio/api.mjs'
const layers = vectorScene(0, { group:'left', duration:5, words:false, effects:false, prefix:'reader' })
const head = layers.find(l => l.id === 'reader-left-head')
head.loop = 'Nod'
head.amount = 5
head.period = 2.6
layers.push(layer('Vector', .2, {
  text:'focus', width:420, size:144, x:540, y:480, duration:4.8,
  effect:'Pop', keys:[{t:1.2,angle:-4},{t:2.4,angle:0}]
}))
export default {...blank, name:'Focus', bg:'#ffffff', dots:false, seconds:5, layers}
```

Use vectorPart('left-arm',start,overrides) for one bundled piece. vectorScene groups are left, right, city and all. Specify words:false and effects:false when inserting only the drawing. Each call uses new IDs unless you supply a prefix. A word uses a Vector with empty art. Width sets the fitted line length and size sets the font height. For art layers text labels the part. Use mediaClip(file) for external SVGs or art for a private or shared asset reference.

Loop timing is clip-relative. period is seconds per cycle and phase is a fraction of one cycle. Still leaves only keys active. Nod uses degrees, Tap gives a brief one-sided rotation, Float uses vertical pixels, Breathe changes scale by a percentage, Pulse varies opacity and Spin rotates once per period. Try 2–5° around a neck, 2° taps around an elbow every .45 s and 1–2% breathing from the waist. Offset phases. Use keys for deliberate actions. splitClip retains the loop phase. Select a covered piece from Layers in the editor.

## Deliver individual files

```powershell
node studio.mjs check demo:svg --no-voice
node studio.mjs render demo:svg --no-voice
node studio.mjs svg demo:svg
```

The bundled seven-second poster is an effects-only motion study. For explainers add actual Voice and timed captions and omit --no-voice. Review early, middle and final frames. Use a frozen project.json for matching IDs across outputs.

The svg command packages project.json and referenced media. parts.json maps visible Vector IDs to files in static/ and animated/. Static files contain editable SVG sources. Animated files embed their artwork and loop the clip's translation, rotation, scale and opacity at 30 fps in a local transparent viewport. View them in a browser with SVG animation support. Still layers stay still. The full Nova render carries entrance and exit effects, blur, camera, stacking, layer start delays and audio. Use static files with Nova motion controls for deterministic re-editing.

## Editor and narration

Use `?vectors=1` to preview the illustration. Clear Build search to see individual SVG layers. Use withFlowEnding(vectorShowcase()) for the version with a portrait ending. See [Editor and examples](../nova-explainer/references/editor.md). Before adding narration check `node studio.mjs audio-mode` and follow [Voice](../nova-explainer/references/voice.md). In external mode use supplied recordings and keep Voice verification enabled.

For independent UI elements, preset keys and reusing a single layer see [Motion parts](../nova-explainer/references/parts.md).
