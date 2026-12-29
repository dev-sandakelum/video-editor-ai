# Interface motion

Use this for a calendar that unfolds into an agenda, a call toolbar that collapses into an app dock, icon hover feedback, and a resizable photo. These are editable timeline layers. The cursor follows scripted keys in the film.

## Editor

Open `?interface=1` or Build → Interface motion → Preview sequence. Use Calendar, Call or Gallery to insert one scene at the playhead. Turn off Include sound cues first for silent inserts. The scenes add full-canvas backdrops. Delete the Backdrop layers for overlays. Use Layers to select a specific digit, speaker, label, button, icon, cursor or cue. Save reusable part preserves that layer's keys.

Use Flex tile for a morphing rectangle. Pick a cover image from the project, change its focal point with panX and panY and set Shade from 0 to 1 behind separate labels. Key width, height and radius. Use UI control for cursors and icons. Key Hot between 0 and 1 to change color. Change glyph and color in Inspector. For a cursor shape change use consecutive clips with matching X and Y. The arrow's tip and the center of either resize handle are the interaction point.

## Code

```powershell
node studio.js check demo:interface --no-voice
node studio.js render demo:interface --no-voice
```

For a new project under projects/ use the following pattern. Pass a local library reference to photo to replace the example. For private imagery retain its assetScope. Read [Asset library](assets.md) before importing or sharing.

```js
import { blank, interfaceScene } from '../../studio/system/api.js'
const layers = interfaceScene('Gallery', 0, {
  duration: 7, title: 'Westminster', subtitle: 'EVENING WALK',
  photo: 'assets/visuals/westminster-dusk.jpg', withSound: true
})
export default { ...blank, seconds: 7, dots: false, layers }
```

- interfaceReel(options) builds all 337 frames at 30 fps. Use interfaceScene(name, startSeconds, options) to insert layers. Set duration in seconds, minimum 1.5, on individual scenes. Retime all related controls together. Set backdrop:false for transparent overlays or withSound:false to omit cues. Use short copy and inspect long replacements.
- Calendar runs 73 frames. Set weekday, month, day (1–31), meeting and next. Resolve the month and day through blur, reveal digits separately, then shrink to a date header. The press lands at local frame 66.
- Call runs 96 frames. Change room to rename the participants. Stagger the speakers, compress both into the roster and land the tray at the same center, dimensions and corner radius as the following dock.
- Gallery runs 168 frames. The pointer visits four icons at frames 17, 34, 50 and 68. The photo emerges behind the dock. Tie the horizontal handle to x minus half the tile width throughout the drag. Key labels from the same left edge. Use cover cropping to preserve the photo's aspect ratio. Inspect the rest and overshoot poses at frames 122, 136 and 141.
- Keep navigation, speaker badges, text, photos and effects separate. Edit the template in interface.js or revise the resulting layers. The reference soundtrack is excluded. Use original or authorized audio. For explainers add private Voice and Caption layers and follow [Voice](voice.md) with standard verification.
