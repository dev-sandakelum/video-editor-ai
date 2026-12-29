# Shared and private assets

Before adding or changing any shared asset, follow assets/README.md. For every new visual, including a single new part, update the asset index. For connected parts, create or update assets/assemblies/<set-id>.md with the final filenames, assembly order, positions, pivots and animation example. Read it before reuse. Verify the pose and motion and run npm test before finishing. Only nonverbal sound effects may be shared as audio. Never share voices.


## Default workflow for every project

Start with the [asset catalog](asset-catalog.md) for exact files, placement, animation and cue choices. Use [video recipes](video-recipes.md) to find the source movement that fits the brief.

1. Check `node studio.js library` for a suitable reusable asset first. Use `node studio.js library coast` to include that project's private files. The editor separates Private, Shared and In use in Media.
2. Create new files privately. A recipe named projects/coast/main.js gets assetScope coast from the CLI. Use unique lowercase recipe names. For direct generators pass the same scope to privateFolder, mediaClip, importAsset and narrate. Browser projects get an ID when opened or created. Preserve assetScope across revisions. A saved JSON keeps the ID after a rename.
3. Review newly generated assets as part of finishing a project. When a piece is polished, original or cleared for reuse and useful in another project, copy it into the shared library automatically. Good candidates include standalone cutouts, icons, backgrounds, textures, silent motion elements, clicks and sweeps. Keep the source and timeline unchanged. Never move a file. If an equivalent copy already exists, reuse its reference.
4. **Only nonverbal sound effects qualify as shared audio.** Never share voice, TTS, dialogue, sung vocals, voice samples, music, beds, podcasts, mixed tracks or video with audio. Listen to unfamiliar effects and verify their source. Never relabel audio to pass the checks. If uncertain, keep it private. Do not automatically share user recordings, screenshots, client work, branding, portraits, sensitive information, imported references or licensed material. Review the full source, including parts cropped or trimmed away.
5. Check the shared result and retain the private original. Mention new shared copies briefly. Use shared references for future projects. The shared library is local to this workspace. Sharing externally is a separate decision.

Use the [social and app icon catalog](social-icons.md) for individual logos, icon grids and app animations.

## Paths and API

| On disk | Reference stored on the layer |
| --- | --- |
| assets/visuals/pin.svg | assets/visuals/pin.svg |
| assets/effects/nova-fx-pop.wav | assets/effects/nova-fx-pop.wav |
| projects/coast/assets/scene.svg | projects/coast/assets/scene.svg |
| Existing assets/legacy.png | legacy.png |

Use a simple file stem with letters, numbers, hyphens or underscores. Keep each file directly in its category folder. Public and private describe organization within one local workspace. The private directory is excluded from Git and scoped in the editor. It is accessible to local users with workspace access. Existing media paths stay valid. Leave old recordings in place.

```js
import {blank, mediaClip, sound, privateFolder} from '../../studio/system/api.js'
// Generate scene.svg in this folder first.
const folder = privateFolder()
const art = mediaClip(folder + '/scene.svg', {id:'scene', duration:4})
const mark = mediaClip('assets/visuals/parts-mark.svg', {width:100,y:210})
export default {...blank, seconds:4, layers:[art, mark, sound('pop', .15)]}
```

Use `mediaClip(file,{bus:'Effects'})` on a verified effect from outside the library. This creates an fx- prefixed private copy. Use Voice for narration, Bed for music. In Media use Import sound effect for effects and Sound → Import voice for speech. Changing a channel alone does not make a general audio import eligible for sharing. Use assetPath(ref,scope) to read a layer reference on disk. Use listAssets(scope) from studio/system/api.js to browse from code.

## Copy after review

```powershell
node studio.js import click.wav --project coast --bus Effects
node studio.js build projects/coast/main.js --out coast-v1
node studio.js inspect projects/coast/exports/coast-v1/project.json
node studio.js share projects/coast/exports/coast-v1/project.json scene
```

Import returns a reference. Insert it in the project before sharing. Use a frozen JSON and the exact layer ID since a recipe can regenerate IDs. The editor equivalent is Inspector → Copy to shared assets. The API is shareAsset(project,layerId). Each copies the entire src or art file and returns the shared reference. For a satellite, review the individual file and insert it as a separate image layer in a working copy. The tool checks project membership, type, audio routing, speech metadata and embedded audio streams in visuals. It cannot reliably determine the contents of a mislabeled sound file. Always review the audio.

Validate before rendering. Pack includes only referenced media under assets/ beside project.json. It can contain narration and sensitive originals. Review contents before sending a package. Never commit or publish a private folder. Exporting the finished movie is independent of copying reusable source assets.
