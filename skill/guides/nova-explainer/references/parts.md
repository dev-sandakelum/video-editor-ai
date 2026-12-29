# Motion parts

Use this workflow when a user needs pieces of an animation independently, including tutorial screens, audio visualizations, orbiting profiles and feedback walls. Identify reusable objects, separate artwork from text and keep each element on its own timeline track. Reference video frames guide the design. They do not supply editable source layers.

## In the editor

Open `?parts=1` for the 16-second visual demo. Build → Motion parts inserts one element at the playhead. Search by name or choose Insert as layers for Timeline, Waveform, Profiles or Feedback. Select each element through Layers to adjust timing, transforms and style. Use Inspector → Animation → Motion to apply Float, Pulse, Orbit, Sweep, Resolve or Bounce. Applying a preset replaces motion keys after confirmation. Clear removes keys. Undo restores the previous edit.

Select Save reusable part in Inspector. Find it under Build, select it to insert a fresh copy at the playhead, or remove the saved entry with ×. Copies keep independent keyframes. This browser shelf is local to the current host and port. It stores layer data and references, so preserve the media paths. Private saved parts stay in their project. For cross-project reuse, use a reviewed [shared copy](assets.md) in the saved layer. For transfer use a project and the pack command.

## From code

Run from projects/ using the project root as the working directory.

```js
import {blank, atom, assemble, motionKeys, reusePart} from '../../studio/system/api.js'
const badge = atom('Badge', 0, {text:'STEP 03', y:300, duration:3})
badge.keys = motionKeys(badge,'Float',{turns:2})
const copy = reusePart(badge,3)
copy.text = 'STEP 04'
const orbit = atom('Avatar',0,{text:'A',move:'Orbit',motion:{radius:280,phase:.25},duration:6})
export default {...blank,seconds:10,layers:[
  badge,copy,orbit,...assemble('Timeline',6,{duration:4,accent:'#2365eb'})
]}
```

- Use [inventory](inventory.md) for current part names. Each atom returns a native Image, Box or Text layer. Set move to null to disable its default motion. Explicit keys take priority. Phase is measured in turns, radius in canvas pixels. Rebuild keys after changing the base pose or duration. Use linear easing for continuous orbit.
- assemble returns a fresh layer array. Its duration must be at least one second. Filter or override individual layers before insertion. To reuse a single item from any trusted project call reusePart(layer, start).

## Continuous motion

Use atomReel() from studio/system/api.js or demo:parts for the linked four-shot demo. Use assemble(name, start, {duration:4}) for a self-contained layout. Use linked:true for consecutive matching pairs (Timeline then Waveform, Profiles then Feedback) or the full sequence in that order. See the [portrait example](asset-catalog.md#people-and-stickers) and [reference timing](video-recipes.md#editing-tutorial). Match adjoining timing and use the same accent and portraits array. Use approved local asset references for portraits, with up to six entries. Missing slots use the original SVG illustrations. Pass withSound:false to atomReel for silence. The default reel uses editable local effects without a narrator. Render with `node studio.js render demo:parts --no-voice`. For narrated films follow [Voice](voice.md).

- Timeline and Waveform share 26 meters at the cut. Each bar has individual height keys. This waveform is illustrative. Align amplitude to actual audio separately if required.
- Profiles and Feedback share six illustrated portraits. The ending orbit poses match the opening card poses. The avatars land before labels appear. Keep avatar, panel and copy on separate layers with synchronized transforms. Check both transition endpoints and intervening frames for overlaps.
- Use different curves for different actions. A scrub should advance with a clear pause at a cut. A click should compress and release. Prefer a moving focus target over a blanket fade. Leave the result legible.
- In parts-stage.js each standalone layout uses a four-second clock mapped to the requested duration. Its helper samples motions into ordinary clip-relative editor keys. Clear keys before replacing the entire path. Rebuild the layout to retime all related clips. Inspect the opening, clicks, first and last frames of linked shots and final focus.
- atoms.js owns the catalog and demo cues. studio/parts-art.js regenerates assets/visuals/parts-*.svg files, overwriting those names. Preserve user artwork in separate files. Update tests and run npm run skill:sync after additions.
