---
name: nova-dashboard-motion
description: Animate dashboard screenshots, app icons and chart cards in Nova. Use for camera tours, curved ribbons, radial card tunnels, scrolling app tiles, kinetic text with floating icons or folder reveals.
---

# Dashboard motion in Nova

Match earlier footage and stills using [video recipes](../nova-explainer/references/video-recipes.md#dashboard-tour). Choose files and independent layers from the [asset catalog](../nova-explainer/references/asset-catalog.md).

Use the [asset library](../nova-explainer/references/assets.md) for private work and approved reusable copies. Work from the project root. Read [Nova production](../nova-explainer/SKILL.md) for exports and speech. The video reference assembles a tilted dashboard, settles into an overview around 2 s, visits the balance, earnings, transactions and team, then pulls back around 13 s and clears the frame. The still reference bends the cards around a tilted cylinder with muted rear faces. Use Tour for the video, Ribbon for the still, or Showcase to combine both. Follow any requested order or motion changes.

For a five-icon animation, use Media → Shared → Apps → Animate apps or call [appStrip](../nova-explainer/references/social-icons.md#animate-five-apps). The third item gets the press.

For Apps and Connect scenes, check the [shared social icons](../nova-explainer/references/social-icons.md) first. Use socialIcons[id].src in satellites with the corresponding labels.

## Prepare the artwork

Inspect the actual image. Identify the bounds and reading order of panels. For a regular grid use rows and columns from 1 to 6. For irregular layouts, measure each panel in pixels including a little whitespace. Divide left and width by source width, top and height by source height. Pass regions as [left,top,width,height] fractions. They replace the grid. Preserve aspect ratio, use up to 36 rectangles and avoid cutting through labels. For a panel spanning several cells, include it once. Use a single region for an intact overview. A convincing full ribbon needs at least five cards. For a long dashboard split it into several shots.

Save a trusted module under projects/. Replace the filename and bounds with the supplied artwork.

```js
import {blank,dashboard,importAsset} from '../../studio/system/api.js'
const art=importAsset('dashboard.png')
const shot=dashboard(art,{
  duration:15, mode:'Tour', gap:5, zoom:1,
  regions:[[0,0,.6,.5],[.6,0,.4,.5],[0,.5,.33,.5],[.33,.5,.67,.5]],
  order:[1,0,2,3]
})
export default {...blank,seconds:15,dots:false,bg:shot.color,layers:[shot]}
```

Use art with a private or shared asset reference, or pass an empty string and supply satellites as an array of imported panel filenames in row-major order. A satellite fills its assigned rectangle, so match its proportions. Unfilled slots fall back to the screenshot or illustrative sample charts when art is absent. Never present the sample figures as user data. Imported pixels move as panels. To animate internal values, rebuild the specific chart from verified data using the sample painter in dashboard-view.jsx as a starting point. Remove sensitive material from files before importing. Pack includes full source images.

## Direct the camera

For the four additional references run `node studio.js render demo:effects --no-voice` or use motionReel() for the editable 22-second sample. The four modes accept the same Dashboard timeline settings. Use 5–7 seconds per shot. Set text to a newline-separated string. The default Dashboard label uses sample copy. Replace the sample copy and logos for real work.

- Tunnel echoes the panels in expanding radial rows with motion trails. order[0] picks the central panel. zoom adjusts its final width. Supply a screenshot in art with the usual grid or regions, or supply separate panels via satellites. Use a sweep near 65% as the camera approaches the hero.
- Apps scrolls two offset rows in opposite directions. Supply one app name per line with its matching logo in satellites at the same index. Use at least five names. The pointer presses the third item at 59% and the selected tile shows a check. Gap controls spacing. Use square, transparent logo artwork.
- Connect echoes the first clip. Use three short lines of text, six optional floating icons in satellites and a dashboard screenshot in art. The first two word changes are at 16% and 32%. A light traces a wave and the dashboard rises during the last third. Set rows and columns to 1 for an intact screenshot.
- Folder echoes the second clip. Lines one to three are the opening phrases. Lines four and five label the folder and prompt. The first three panels become page previews. At 67% the cursor presses the folder and the cards expand into a board. Use a click on the press.

Example for an icon row in projects/ with local image files

```js
import {dashboard,importAsset,blank,sound} from '../../studio/system/api.js'
const names=['Files','Mail','Tasks','Chat','Calendar']
const satellites=names.map(name=>importAsset('art/'+name+'.png'))
export default {...blank,seconds:6,dots:false,layers:[
 dashboard('',{mode:'Apps',duration:6,text:names.join('\n'),satellites}),
 sound('click',3.54,.2)
]}
```

- order uses zero-based panel indices. Choose a small number of landmarks so that each close-up holds for at least a second. The default visits upper right, upper left and lower right. For custom motion, add ordinary Nova transform keys or a Camera layer. Keep meaningful content in the portrait safe area.
- tilt is the vertical bend angle in degrees. Start at 18. Ribbon completes one rotation. Rear surfaces appear reversed as on a physical strip. zoom multiplies the automatic framing in Tour and Showcase. gap sets spacing in stage pixels. color sets the background. speed 1 fits the sequence to duration. phase and cycle allow starting partway through a move. Use phase .15 and a long cycle for a stable overview.
- In the editor select Dashboard under Motion graphics. Set Dashboard to the imported screenshot and choose the layout. Remove the standalone image layer created by upload when using it only as a texture. Panel images override individual slots. Custom regions and order are authored in code.
- For the reference-style effects-only demo run `node studio.js render demo:dashboard --no-voice`. For narrated work create the voice and captions and use normal validation. Check a wide view, every focus stop, the ribbon and exit. Confirm legibility, crop edges and source figures. Use the final project JSON with `node studio.js pack` to transfer assets.

## Editor and narration

Use `?effects=1` for Tunnel, Apps, Connect and Folder or `?dashboard=1` for the original sequence. Use motionReel() and demoDashboard() in dashboard.js for the two editable examples. Confirm the last two reveals show separate panels. See [Editor and examples](../nova-explainer/references/editor.md). Before adding narration check `node studio.js audio-mode` and follow [Voice](../nova-explainer/references/voice.md). In external mode use supplied recordings and keep Voice verification enabled.

For independent UI elements, preset keys and reusing a single layer see [Motion parts](../nova-explainer/references/parts.md).
