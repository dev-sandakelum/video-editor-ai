# Production from code

All paths below are relative to the repository root. No UI steps. Node 22.14 or compatible modern Node with ESM, npm, Windows, Python, Chrome, FFmpeg and FFprobe are used here. For a fresh installation run `npm ci` and `npm run tools`. The Python speech packages live in studio/system/cache/speech. The Whisper model downloads once. Set NOVA_BROWSER to a local Chrome executable if needed. Test the workspace with `npm test`. No paid rendering or voice provider credentials are required by the code path.

## Commands
```powershell
node studio.js help
node studio.js new projects/parcel/main.js
node studio.js inspect projects/parcel/main.js
node studio.js check projects/parcel/main.js
node studio.js build projects/parcel/main.js --out parcel-v1
node studio.js still projects/parcel/exports/parcel-v1/project.json --at 1.25 --draft
node studio.js render projects/parcel/exports/parcel-v1/project.json --draft
node studio.js render projects/parcel/exports/parcel-v1/project.json --out parcel-final
node studio.js verify projects/parcel/exports/parcel-final/film.mp4 projects/parcel/exports/parcel-final/project.json
node studio.js pack projects/parcel/exports/parcel-final/project.json --out parcel-package
node studio.js svg demo:svg
```

- Edit the new script before production. New refuses to replace existing scripts. Use distinct paths for revisions. Without --out each command creates its own timestamped directory when it produces files.
- SOURCE can be a plain JSON project, {project: ...} props or a trusted .js exporting a default object, promise or function returning a project. Importing a module runs its code even during inspect. Freeze a build once to keep generated IDs stable, avoid repeated TTS and check exactly what will render. Use JSON for untrusted inputs and inspect as data.
- Inspect lists IDs, timing, text and assets. Check verifies schema, layer types, IDs, numeric bounds, files, caption timings and voice routing. Build and upgrade write editable JSON without requiring narration. Still writes frame.png. Render writes project.json, props.json, film.mp4 and report.json. --draft halves resolution and preserves frame rate. Verify checks an existing movie against an optional project. Pack preserves the public and private paths of referenced files beside the project, including artwork and default catalog sheet. Transfer to a compatible Nova installation and keep filenames unchanged. Source scripts and dependencies are separate.
- To apply an older timeline use `node studio.js upgrade old.json --out upgraded`. Untagged audio defaults to Media except the legacy node-loop.mp3 filename. Assign real speech to Voice explicitly. Preserve sources.
- If renders fail, read the error and check the asset, executable, text lengths, time bounds or speech setup. Keep the failed report, address the underlying cause and re-render to a fresh directory. Never suppress verification to pass a narrated brief.

## Music

Use `node studio.js music SOURCE FILE [--max 0.30] [--id BED_ID] [--out FOLDER]` to import or replace music in a fresh editable JSON output. Omit --max on replacements. See [Music and speech](voice.md#background-music).

## Author and edit
The new command creates a project script from studio/system/start.template. Replace its text and visuals before running it. Use demo:motion to inspect an editable preview in memory. For edits, load an existing project and use revise() with a layer ID.

```js
import {blank,layer,scene,sound,narrate} from '../../studio/system/api.js'
const voice = await narrate({text:'The cache already holds this answer.',start:.2})
const seconds = Math.max(4,Math.ceil(voice[0].duration+.6))
const graphic = layer('Router',0,{id:'routes',duration:seconds,text:'Cache\nLookup\nWorker',speed:.3})
export default {...blank,name:'A cache hit',seconds,layers:[
 graphic,layer('Text',0,{id:'head',y:360,text:'A faster reply',duration:seconds}),
 sound('click',.15,.18),...voice
]}
```

Read files with readFileSync and JSON.parse. Migrate before editing. Use revise(project,id,{...fields}) for a copy with one change, a function returning a patch for calculated changes or null to remove. Change order with array splice and insert. Duplicate via structuredClone plus a new unique id. Use splitClip(layer, absoluteTime) for source cuts and simple keys. It returns two objects. Insert both in place of the original and shift other tracks explicitly for a ripple edit. Recalculate captions for cut speech. Animated widget phases restart on a split. Rebuild their animation if continuous motion is required. Keep transcript, duration and audio in sync.

## Import, cut and transcribe

SVG is also supported. mediaClip imports a local SVG as a Vector layer using art. In the editor, Build → SVG illustration inserts the study or its cutouts, and Media accepts individual SVGs. The svg command packages the project and writes one static and one standalone animation per visible Vector. See the project SVG skill for playback limits.
```js
import {blank,mediaClip,transcribeClip} from '../../studio/system/api.js'
const clip = mediaClip('recordings/talk.mp4', {
 start:0,offset:3,duration:8,fit:'Cover',bus:'Voice'
})
const captions = transcribeClip(clip,{group:3})
export default {...blank,name:'Excerpt',seconds:8,layers:[clip,...captions]}
```

Follow [Asset library](assets.md) on every project. mediaClip imports new local assets into project storage, probes duration, and creates a layer. Use importAsset(file) for an asset reference usable by art or satellites. Commands import and transcribe accept a local file and print JSON. Inputs supported by the importer are mp4, webm, mov, wav, mp3, m4a, ogg, png, jpg, jpeg, webp and gif. Use H.264/AAC MP4, WAV/MP3 and PNG/JPEG/WebP for predictable preview and export. Transcode unsupported browser codecs. Verify any animation in animated-image sources. Trim by offset/duration or create a separate file using the FFmpeg skill. Preserve the original.

## Other surfaces

For workspace settings, demos and project recipes read [Editor and examples](editor.md).
- HyperFrames: edit studio/motion/hyperframes/index.html, lint with `node node_modules/hyperframes/bin/hyperframes.mjs lint studio/motion/hyperframes`, render with `node --import ./studio/system/paths.js node_modules/hyperframes/bin/hyperframes.mjs render studio/motion/hyperframes -o projects/legacy/exports/unique.mp4 --fps 30 --workers 2`, then import with mediaClip. HTML remains editable separately.
- Optional browser: npm start serves the same Film at 127.0.0.1 port 4173. ?sample=1 opens the motion preview. Open JSON reads plain project.json. Build inserts graphics, effects and scenes. Media imports and reuses local files. Sound previews cues and manages the mixer. Layers searches, hides and selects. Inspector edits fields and keys. Timeline scrubs, zooms, trims and splits. Save replaces the active project’s project.json after copying the previous file to projects/<id>/temp/previous.json. Existing browser tabs can have unsaved state. CLI outputs remain separate.
- Legacy: story.json, index.jsx, voice.ps1 and npm run legacy/voice/demo/export belong to the earlier preset. They do not export the layer editor. Use those only for an explicit legacy request.
- `node studio.js audio-mode [external|auto]` reads or changes the workspace narration setting. See voice.md.
