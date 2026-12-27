# Nova
## Code-only workflow for Codex and Claude

Start with [the shared Nova skill](.agents/skills/nova-explainer/SKILL.md). It works without opening the editor or running its server. From this directory:

```powershell
node studio.mjs help
node studio.mjs new projects/my-film.mjs
# Edit the script with your idea, then check and render it.
node studio.mjs check projects/my-film.mjs
node studio.mjs render projects/my-film.mjs
```

Use `node studio.mjs render examples/showcase.mjs` for the six-scene narrated sample. See examples/revise.mjs for an edit of an existing timeline. Each render creates a new output folder with the MP4, editable project, props and verification report. For an intentionally unvoiced production use --no-voice. The default speech engine in scripts is local Windows speech. The bundled example uses prerecorded Edge speech. The first local Whisper run downloads a model.

The skill source lives under .agents/skills/nova-explainer. Claude reads it through CLAUDE.md and the .claude skill. After changing supported capabilities, review the [upgrade protocol](.agents/skills/nova-explainer/references/upgrade.md), run `npm run skill:sync` and `npm test`. Newer project schema versions are rejected until supported.

## 3D product motion

Run `node studio.mjs render examples/product.mjs` for the 23-second Roam demo with narration and effects. The [product guide](.agents/skills/nova-explainer/references/product.md) covers building from scratch, replacing device screens, adding 3D panels, keying pointer clicks and moving the camera over a desk. The portrait output stays at 1080 × 1920, 30 fps. All geometry runs in the existing Chrome renderer.

In the running editor, open [Product in motion](http://127.0.0.1:4173/?product=1) or use Build → Product motion. Select a 3D set, then choose Desktop, Phone, Gallery, Desk or Outro in the inspector. Under Media import an image, then select the set again and choose its screen image. Remove the standalone image layer if it is only needed as a texture. Download a JSON copy to preserve the active project.

## Optional browser editor
Open [Motion studies](http://127.0.0.1:4173/?sample=1) to try the six editable scenes. The sample opens separately and Save replaces the studio's current project. Use the file icon to download a copy instead. On narrow screens switch between Library and Inspector above the tool panel.

- **Build** inserts individual graphics or complete scenes. Include sound cues adds independent audio clips. Move them separately to retime. Select an item in Layers to jump to its beginning.
- **Media** imports files to public. Use Cover for cropping and adjust Crop X/Y. Choose a photo for a chat avatar, orbital badge, map or catalog tile from the inspector. Catalog accepts a title and up to six lines of name | price. The starter sheet is in public/nova-catalog.png.
- **Area blur** covers the layers below it. Put text above it to keep a label sharp. For actual redaction remove the sensitive material first. Enable Pin above camera on titles that should stay fixed. The last active camera in the layer list takes precedence.
- **Sound** previews original effects and sets mix levels. Assign narration to Voice. Enable Duck under voice on a background clip to reduce its gain when voice clips are active. To rebuild the WAV library run `node build-cues.mjs`.
- **Timeline** supports scrubbing, dragging clip edges, zoom, split and selecting layers. Use space to play, arrow keys to step by one frame, and Esc to leave theater mode. Audio waveforms are previews for browser-decodable files under 15 MB.

Run npm start and visit http://127.0.0.1:4173 for the blank layer editor. On a fresh Windows install use npm ci and npm run tools first. Chrome and Python are needed for rendering and speech.

Insert layers at the playhead. Drag clips horizontally to change start time. Trim with offset and duration. Split inside a clip. The canvas duration controls the output length. Set a starting pose, seek inside the clip, record a pose and drag to its destination. Further pose changes inside a keyed clip create keys. Return to the clip start to edit its initial position.

Save writes project.json. Download JSON for named versions. Keep public/ with them because media is referenced by filename. Export MP4 uses the current timeline even before saving. Output and snapshots are in out/. Refresh after Codex changes files, saving your edits first.

Edge TTS sends selected text to Microsoft. Whisper downloads a tiny model once and transcribes locally. FFmpeg cut creates a new video clip. HyperFrames renders motion/index.html as an imported clip. Edit that HTML with Codex for custom motion. Replace the original or hide it to avoid doubling audio.

## Earlier composition (npm run legacy)
Open this folder in Codex. Try “Make a 30-second explainer about how a parcel locker works. Use a diagram, generate draft narration and render a preview.”
Codex edits story.json and can extend index.jsx. No API key or separate AI service is needed inside the editor.
Choose Nova, scrub the timeline, and adjust Props. For persistent changes edit story.json. Props overrides in the browser do not automatically apply to CLI exports.
On Windows with Chrome and Node installed, run npm ci on a fresh checkout. npm run voice uses Windows speech and replaces the demo WAVs. npm run demo creates a 540×960 draft. npm run export creates out/Nova.mp4 at 1080×1920, 30 fps. Keep previous renders under different names.
Use your own audio in public for production. Captions use approximate timing unless wordStarts is provided. See AGENTS.md for scene fields.
