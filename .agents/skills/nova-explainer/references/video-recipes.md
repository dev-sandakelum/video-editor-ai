# Rebuild a shot from an earlier reference

Choose by what the viewer should see. Search the filename below for a particular upload. The source times describe observed footage. The preview times describe Nova's own editable examples. None of these recipes requires the reference MP4, its soundtrack or a previous client project.

| Viewer action | Nova preview and time | First choice |
| --- | --- | --- |
| Follow a chat, reveal hidden data, see a surge | `demo:motion` · 0–24.5 s | [Explainer](#chat-and-system-explainer) |
| See an app on several devices | `demo:product` · 0–23 s | [Product](#device-promo) |
| Explore a dashboard or curve panels | `demo:dashboard` · 0–15 s | [Tour](#dashboard-tour) |
| Dive through cards or pick an app | `demo:effects` · 0–5.5 / 5.5–11 s | [Tunnel or Apps](#still-images-and-the-ending) |
| Bring scattered tools together | `demo:effects` · 11–16.5 s | [Connect](#floating-icons-and-a-wave) |
| Turn a folder into a board | `demo:effects` · 16.5–22 s | [Folder](#folder-reveal) |
| Scrub, cut and reveal audio | `demo:parts` · 0–4 / 4–8 s | [Tutorial](#editing-tutorial) |
| Turn participants into responses | `demo:parts` · 8–12 / 12–16 s | [Profiles](#people-and-feedback) |
| Join a meeting, hover or drag | `demo:interface` · 0–11.23 s | [Interface](#calendar-call-and-photo) |
| Articulate a character or close on a portrait | `demo:svg` · 7 s / `demo:outro` · 5 s | [Illustration and ending](#still-images-and-the-ending) |

## Start with one action

Keep 1080 × 1920 at 30 fps by default. Recompose wide or square material around the action. Choose one subject, a visible change and a readable result. Time them to the new narration. A demo supplies motion and example data. Replace names, screenshots, labels and metrics with approved content. For each shot record the requested duration, retained object, asset IDs, contact frame, cue and exit pose.

Run from the repository root. To examine a particular example substitute the preview name and a time from its row. Use [editor starting views](editor.md) for the same examples in the UI.

```powershell
node studio.mjs library
node studio.mjs inspect demo:effects
node studio.mjs still demo:effects --at 14.7 --draft
node studio.mjs build demo:effects
```

Use the printed output directory to find project.json. For new work import the helpers below from `../studio/api.mjs` under projects/. Spread arrays returned by `scene`, `assemble`, `vectorScene` and `interfaceScene` into layers. Insert a single `dashboard` or `layer` directly. Helpers such as `motionReel()` return whole projects. Choose [assets by role](asset-catalog.md) and read the [layer guide](layers.md) for controls.

## Chat and system explainer

`WhatsApp Video 2026-12-27 at 08.50.00.mp4` · 94.43 s · portrait, 30 fps

Use when an explanation needs a concrete problem and a visible resolution. The chat is the anchor. Start with orbiting badges, push into a typed exchange around 8–17 s, pull back to documents and routing around 25–33 s, return to a locked receipt and product photos around 42–58 s, then multiply messages around 67–75 s. Resolve the wide diagram around 83–92 s.

- Start with `showcase()` or take one group using `scene(index, at, true, false)`. Indices 0–5 give Orbit, private details, Documents, Storm, Router and Catalog. Use `scenes[index].seconds` for its native length. Use Chat for automatic typing and scrolling. Put the assistant name first, then one message per line with > before user lines. Use separate Bubble and Text layers for custom timing. Replace demo captions with the new transcript.
- Keep the composer stationary while previous bubbles rise. Add type at input, pop at send and notify on response. For access control, order the artwork, Focus, lock badge and pinned caption from back to front. Use invented or sanitized data. Check focus while the camera moves.
- Use six ordered product pictures and price lines for Catalog. Use rush once as the crowd grows. Leave the counter sharp and return to one readable outcome. See [visual direction](direction.md) for the framing and caption treatment.

## Device promo

`0ac9d4620f7d7bd4db9ecec030f516eb.mp4` · 25 s · wide, 60 fps

The blue desktop fans out, the pink handset turns, an iris leads to a dark floating gallery, and the office view folds into an overhead phone before a white brand hold. Use this to connect desktop and mobile states of the same product.

Start from `productShowcase()`. In the 23 s demo Desktop starts at 0, Phone at 4, Gallery at 8.2, Desk at 12.4 and Outro at 19.4. The overlaps last 0.4 s. For one device use `layer('Product3D', at, {shot:'Phone', duration:4.6, satellites:[mark,portrait,landscape]})` with approved image references. Switch artwork while the screen faces away. Animate foreground cards separately with Card3D. Align the Pointer press and click. Check the back face, crop after rotation and desk contact. Use [product settings](product.md) for phase, screen sizes and motion. The product logo hold and personal Flow ending serve different briefs.

## Dashboard tour

`a287f5aa9825ce9d334e32e6fbcefc45_720w.mp4` · 15 s · square, 30 fps

Tilt into an assembled overview by about 2 s. Visit the upper right balance, upper left earnings, lower left transactions and lower right tiles. Return wide around 13 s before exiting. Keep the same data between shots.

Use `dashboard(art,{mode:'Tour', start:at, duration:15, regions, order})`. Measure each panel as fractions of screenshot width and height. Put zero-based region indices in viewing order. Use one region for a single intact view. An imported chart moves as pixels. Rebuild bars as individual layers for data changes. Check label cuts and hold each stop. `demoDashboard()` uses Showcase, combining Tour with the separate ribbon still. See [dashboard controls](../../nova-dashboard-motion/SKILL.md).

## Floating icons and a wave

`6672b07f6b92ca2670b69c365d3514b5_720w.mp4` · 6.87 s · wide, 30 fps

A blurred word resolves. App tiles float in around the copy, then a moving point traces a wave and leads to a dashboard. Use to introduce the common view produced by several inputs.

Use `dashboard(art,{mode:'Connect', start:at, duration:d, rows:1, columns:1, text:'Many tools\nOne team\nOne view', satellites:logos})`. Supply six [app sources](social-icons.md) in logos. In Nova the phrases change at 16% and 32%, the trace runs from 39–63% and the board rises at 69–91%. Place a sweep near `at + .69*d`. Inspect the board after it settles. Keep short copy clear of the floating icons.

## Folder reveal

`51939b1797b37f470c29dc2a24c31447_720w.mp4` · 5.70 s · wide, 30 fps

Short phrases pass through blue emphasis, a translucent folder appears between the words and a cursor opens it into a board. Use for files, imports or a collection becoming a workspace.

Use `dashboard(art,{mode:'Folder', start:at, duration:d, rows:2, columns:2, text:'Collect\nChoose\nOpen\nDrafts\nView files'})` for an evenly divided four-panel image. Use regions for irregular panels. The first three panels appear as sheets. Lines four and five label the folder and prompt. Add `sound('click',at+.67*d,.16)` and inspect the expansion at 69–91%. Check that previews match the final board. For both Folder and Connect these percentages assume a full cycle at speed 1 with no phase offset. Use separate Control, Tile and Text layers for independent timing.

## Editing tutorial

`0707f8175f8e4c791128e17b836e5471_720w.mp4` · header reports 104.33 s · portrait, 30 fps

The available copy has decoding errors. Use the observed opening through roughly 50 s. The later sequence is unverified. The opening pairs a kinetic heading with a timeline, then a step badge and document appear around 14–22 s. A chat prompt gives way to a waveform around 26–30 s. A cursor selects a voice around 34–38 s. An upload panel follows around 50 s.

Keep a pale Mist background and offset Sphere accents. Separate the step Badge, emphasized Word, preview panel and cursor. For a single action use `assemble('Timeline', at, {duration:4})` or `assemble('Waveform', at, {duration:4})`. For a continuous cut use the first two layouts of `atomReel()`. Carry the 26 bars over the boundary, pause the playhead before the cut and match a lock cue to the edit. The bars are illustrative. Align them to measured levels if accuracy matters. The visible voice service is part of the example. Use the project's actual [audio mode](voice.md).

## People and feedback

`72d87685e5a256cce6349c321755c249_720w.mp4` · 5.63 s · wide, 30 fps

A blurred purple hub resolves into an orbit of faces. Around 2 s the orbit recedes and cards enter. Around 3–5 s specific replies sharpen as other cards soften. Use for several contributors becoming individual results.

Use the [portrait slots](asset-catalog.md#people-and-stickers) with Profiles followed by Feedback. Keep the same six sources in order. Underlay Bloom, cross the cut with the same faces and let each face land before its label. Change the sample text on the returned Text layers. For a single highlighted reply blur the others and leave the selected card and copy sharp. Inspect both sides of the cut and midway through each move. See [motion parts](parts.md).

## Calendar, call and photo

`ad7a1ecc450c7d1bcd337f3605d0b04a_720w.mp4` · 11.23 s · square, 30 fps

Calendar letters sharpen into a date. The agenda darkens around 1.5 s and Join is pressed at 2.2 s. A call pill opens into speakers and a roster, then folds into a dock by 5.63 s. Four hovers precede the photo click near 8.33 s. The left edge drags out around 9.7–10.33 s and the result swipes away.

Use `interfaceReel()` for the full 337 frames. Use `interfaceScene('Gallery', at, {duration:6, photo:'assets/visuals/westminster-dusk.jpg'})` for just the drag. Calendar, Call and Gallery span 73, 96 and 168 frames respectively. When retiming, multiply each local frame fraction by the new scene duration. Keep the handle at `x - width/2` and match the roster and dock bounds across the cut. Check overshoot, icon hover color and photo cropping. See [interface controls](interface.md) for local frames and options.

## Still images and the ending

These references came from stills or supplied code. The timing is a Nova design choice.

- **Ribbon** bends five or more dashboard panels around a tilted strip. Use `mode:'Ribbon'`, start near 18° tilt and keep important labels on front faces. Use Showcase to combine it with the tour.
- **Tunnel** spreads dashboard panels in radial rows. Use `mode:'Tunnel'` and place the hero panel index first in order. Aim a sweep at the approach near 65%. Keep the hero legible while peripheral cards streak.
- **Apps** moves two rows of rounded app tiles in opposite directions. Supply at least five square icons with labels in matching order. Slot 2 receives the press at 59% of a normal cycle. Use the [sticker sheet](social-icons.md) for standalone or embedded icons.
- **Violet study** surrounds two seated readers with individually animated black words. Use `vectorShowcase()` or select one group with `vectorScene`. Read the [assembly guide](../../../../public/assets/assemblies/study.md) first. Keep heads, sleeves and laptops on their own pivots and the skyline soft. See [SVG motion](../../nova-svg-motion/SKILL.md) for exports.
- **FlowLoader** uses the supplied portrait, wave motion, particles and a final glint to black. Leave the ending caption-free. For a fixed 180 s film finish speech and captions before 175 s and call `withFlowEnding` once on a 175.4 s project. Its 0.4 s overlap and 5 s duration yield 180 s. Confirm the selected art, since the shared mark replaces an absent local portrait. See [Flow](layers.md).
- **Studio screenshots** explain the [editor layout](editor.md) and [narration workflow](voice.md). Treat tool names as context. Check available commands in [inventory](inventory.md) before choosing a provider or promising a feature.

## Combine two techniques

This six-second effects-only example takes the selected tile from Apps into a new shot as an independent Image. The confirmation badge, label and cues are individually editable. Change the third ID to change both the selected tile and the result. Use a fresh file such as projects/channel-selection.mjs.

```js
import {blank, dashboard, socialIcons, socialIcon, atom, sound} from '../studio/api.mjs'
const ids = ['discord','gmail','youtube','spotify','instagram']
const apps = ids.map(id => socialIcons[id])
const cut = 4
export default {...blank, name:'Channel selection', seconds:cut+2, dots:false, layers:[
  dashboard('', {mode:'Apps', duration:cut, text:apps.map(a=>a.name).join('\n'),
    satellites:apps.map(a=>a.src), exit:'None'}),
  sound('click', cut*.59, .16),
  atom('Mist', cut, {duration:2, effect:'None', exit:'None'}),
  socialIcon(ids[2], cut, {x:540, y:885, width:160, duration:2, effect:'None',
    keys:[{t:0,y:1101,blur:9},{t:.32,y:873,blur:0},{t:.47,y:885}]}),
  atom('Approved', cut+.4, {x:608, y:943, width:64, duration:1.6}),
  atom('Label', cut+.42, {text:apps[2].name+' selected', y:1060, duration:1.58}),
  sound('pop', cut+.4, .14)
]}
```

```powershell
node studio.mjs check projects/channel-selection.mjs --no-voice
node studio.mjs render projects/channel-selection.mjs --draft --no-voice
```

Inspect the pointer at 2.36 s, both sides of 4 s and the confirmation at 4.7 s. For a narrated film, follow [production](production.md) and [voice](voice.md), add private Voice clips and timed captions, and verify without `--no-voice`. Retain the user's Bed maximum and automatic ducking. Keep original recordings, source frames and private materials out of shared assets.
