# Editor and examples

Use the CLI for unattended work. The browser editor is optional. Run `npm start` from the root and use the printed localhost URL. The default port is 4173. NOVA_PORT selects another port. Restart the server after changing JSX because it bundles the editor at startup.

Use [video recipes](video-recipes.md) to find the right preview and playhead time for a reference. Look up the [asset catalog](asset-catalog.md) for filenames to search in Media or names to search in Build.

## Starting views

Append one query to the URL. These open examples in memory. Use + for a named project or Projects to open a saved folder. Save and Export write projects/<id>/project.json and keep the previous save in temp. ZIP saves the editable folder with private media and excludes temp and earlier exports. Extract to projects/ with the original folder name. Never overwrite a folder on import.

| Query | Starting point |
| --- | --- |
| `?agents=1` | [Agent motion](video-recipes.md#agent-motion) · Build → Agent motion offers Agent QA (6 s) and Travel app (15 s). Toggle Include sound cues before inserting or previewing. |
| `?social=1` | [SaaS motion](video-recipes.md#saas-motion) · Build → SaaS motion inserts four seconds of editable layers at the playhead. Preview opens the full sequence. |
| `?interface=1` | [Interface motion](interface.md) with calendar, call and gallery layers |
| `?parts=1` | [Motion parts](parts.md) with editable layouts |
| No query | Blank project and Projects chooser |
| `?sample=1` | Motion studies with effects |
| `?product=1` | Device and card animation |
| `?vectors=1` | Editable illustrated poster |
| `?dashboard=1` | Dashboard assembly, tour and ribbon |
| `?effects=1` | Tunnel, Apps, Connect and Folder |

## Workspace

Sound → Background music imports a looping track for the current film. Select a clip for replacement if there are multiple songs. Adjust Max volume here and individual clip gain in Inspector. The Music lane displays the automated gain. See [Music and speech](voice.md#background-music).

Media opens on Shared. Filter by MCP, Apps, Parts, Study, Photos or Effects. Search by name, category or filename. Hover or focus a tile to reveal Preview. Use the expand button to inspect an image or play audio or video without inserting it. Click the tile or choose Insert in the preview to add a layer at the playhead.

- MCP adds a [sized Vector](asset-catalog.md#mcp-graphics). Apps adds an individual sticker or a [five-icon animation](social-icons.md#animate-five-apps).
- Study inserts individual pieces with their original positions, pivots and loops. Insert as layers adds the complete seven-second scene without lettering or effects. Follow the [assembly guide](../../../../assets/assemblies/study.md).
- Parts uses each motion part's native size and movement. Effects inserts a cue on the Effects channel. Import SFX stores a new sound effect privately.

See [Asset library](assets.md) for Media → Private, Shared and In use. Use Inspector → Copy to shared assets after review. Save the project to preserve its private folder ID.

- Build searches layer names. Clear the search to restore sample cards, individual SVG parts and scene controls. Use linked cues for sound effects. Import narration separately.
- Import media on the empty canvas, drop a file onto the preview or use Media. The dotted workspace outside the portrait is editor decoration. Canvas grid dots are a project setting.
- Sound → Import voice at playhead places a recording on Voice. Use the mixer for channel levels. External audio only changes the whole workspace. Follow [Voice](voice.md) before choosing a generator. The switch neither mutes existing recordings nor disables Whisper.
- Layers selects and hides clips. Inspector shows canvas controls without a selection and layer properties with a selection. Use the timeline for timing, splits, zoom and trims. Check theater view for framing.
- Export a separate version with [Production](production.md). Check the final mix, title clearance, caption timing and first and last frames.

## Built-in previews

Run `node studio.js check demo:motion --no-voice` to validate without writing a project. Other sources include demo:interface, demo:product, demo:svg, demo:dashboard, demo:effects, demo:parts and demo:outro. These previews use no recordings. For a narrated film add new project-private audio, align captions and verify without --no-voice. End captions before the portrait. See [Layer guide](layers.md) for overlap and cue timing.
