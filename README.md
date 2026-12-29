# Nova Studio 3

Open the [workspace guide](skill/guides/nova-explainer/references/workspace.md) for the five folders and project lifecycle. Start the editor with npm start. Choose a folder from Projects or use + to create one. ZIP packages a saved project including its private media.

## Background music

Sound → Background music imports or replaces a private track. Set Max volume once. The track loops, dips before speech and rises in pauses. The Music lane shows the volume curve. For automation use `node studio.js music SOURCE FILE` or `withBackgroundMusic(project, file)`. See [music and speech](skill/guides/nova-explainer/references/voice.md#background-music).

## Interface motion

Open [Interface motion](http://127.0.0.1:4173/?interface=1) with the editor running or run `node studio.js render demo:interface --no-voice`. Build → Interface motion inserts editable calendar, call and gallery sequences. See the [guide](skill/guides/nova-explainer/references/interface.md) for image replacement, hover animation and synchronized resize handles.

## Individually animated SVGs

Open [the SVG poster](http://127.0.0.1:4173/?vectors=1) with the editor running. In Build → SVG illustration, add a full character, a single cutout or an editable word. Select a layer to set its pivot and motion. Use Media to import a separate SVG. See the [SVG motion skill](skill/guides/nova-svg-motion/SKILL.md) for custom artwork and exports.

```powershell
node studio.js render demo:svg --no-voice
node studio.js svg demo:svg
```
## Code-only workflow for Codex and Claude

Start with [the shared Nova skill](skill/guides/nova-explainer/SKILL.md). It works without opening the editor or running its server. From this directory:

```powershell
node studio.js help
node studio.js new projects/my-film/main.js
# Edit the script with your idea, then check and render it.
node studio.js check projects/my-film/main.js
node studio.js render projects/my-film/main.js
```

Use `node studio.js render demo:motion --no-voice` for six editable scenes with sound effects. Previews are built in memory and ship without voice recordings. Each render creates a new folder with the MP4, editable project, props and verification report. Add private narration and timed captions for explainers. The first local Whisper run downloads a model.

The skill source lives under skill/guides/nova-explainer. Claude reads it through CLAUDE.md and the .claude skill. After changing supported capabilities, review the [upgrade protocol](skill/guides/nova-explainer/references/upgrade.md), run `npm run skill:sync` and `npm test`. Newer project schema versions are rejected until supported.

## 3D product motion

Run `node studio.js render demo:product --no-voice` for the 23-second Roam demo with sound effects. The [product guide](skill/guides/nova-explainer/references/product.md) covers building from scratch, replacing device screens, adding 3D panels, keying pointer clicks and moving the camera over a desk. The portrait output stays at 1080 × 1920, 30 fps. All geometry runs in the existing Chrome renderer.

In the running editor, open [Product in motion](http://127.0.0.1:4173/?product=1) or use Build → Product motion. Select a 3D set, then choose Desktop, Phone, Gallery, Desk or Outro in the inspector. Under Media import an image, then select the set again and choose its screen image. Remove the standalone image layer if it is only needed as a texture. Download a JSON copy to preserve the active project.

## Optional browser editor
Open [Motion studies](http://127.0.0.1:4173/?sample=1) to try the six editable scenes. The sample opens separately and Save replaces the studio's current project. Use the file icon to download a copy instead. On narrow screens switch between Library and Inspector above the tool panel.

- **Build** inserts individual graphics or complete scenes. Include sound cues adds independent audio clips. Move them separately to retime. Select an item in Layers to jump to its beginning.
- **Media** imports files privately and offers Shared and In use views. See the [asset library guide](skill/guides/nova-explainer/references/assets.md) for copying reusable visuals and sound effects. Use Cover for cropping and adjust Crop X/Y. Choose a photo for a chat avatar, orbital badge, map or catalog tile from the inspector. Catalog accepts a title and up to six lines of name | price. The starter sheet is in assets/nova-catalog.png.
- **Area blur** covers the layers below it. Put text above it to keep a label sharp. For actual redaction remove the sensitive material first. Enable Pin above camera on titles that should stay fixed. The last active camera in the layer list takes precedence.
- **Sound** previews original effects and sets mix levels. Assign narration to Voice. Background music on Bed automatically follows Voice. To rebuild the WAV library run `node studio/system/build-cues.js`.
- **Timeline** supports scrubbing, dragging clip edges, zoom, split and selecting layers. Use space to play, arrow keys to step by one frame, and Esc to leave theater mode. Audio waveforms are previews for browser-decodable files under 15 MB.

Run npm start and visit http://127.0.0.1:4173 for the blank layer editor. On a fresh Windows install use npm ci and npm run tools first. Chrome and Python are needed for rendering and speech.

Insert layers at the playhead. Drag clips horizontally to change start time. Trim with offset and duration. Split inside a clip. The canvas duration controls the output length. Set a starting pose, seek inside the clip, record a pose and drag to its destination. Further pose changes inside a keyed clip create keys. Return to the clip start to edit its initial position.

Save writes projects/<id>/project.json. Export saves first and writes to that project’s exports folder. ZIP includes private inputs and scripts. Refresh after Codex changes files, saving your edits first.

Edge TTS sends selected text to Microsoft. Whisper downloads a tiny model once and transcribes locally. FFmpeg cut creates a new video clip. HyperFrames renders motion/index.html as an imported clip. Edit that HTML with Codex for custom motion. Replace the original or hide it to avoid doubling audio.

## Earlier composition (npm run legacy)
Open this folder in Codex. Try “Make a 30-second explainer about how a parcel locker works. Use a diagram, generate draft narration and render a preview.”
Codex edits story.json and can extend index.jsx. No API key or separate AI service is needed inside the editor.
Choose Nova, scrub the timeline, and adjust Props. For persistent changes edit story.json. Props overrides in the browser do not automatically apply to CLI exports.
On Windows with Chrome and Node installed, run npm ci on a fresh checkout. npm run voice uses Windows speech and replaces the demo WAVs. npm run demo creates a 540×960 draft. npm run export creates projects/legacy/exports/Nova.mp4 at 1080×1920, 30 fps. Keep previous renders under different names.
Use your own audio in projects/legacy/assets for production. Captions use approximate timing unless wordStarts is provided. See AGENTS.md for scene fields.
