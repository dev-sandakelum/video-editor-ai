# Studio notes

## v3.0.0 · Project folders

Use [the project workflow](workspace.md). The project schema remains compatible. Commands run from the root with node studio.js. The UI, motion modules and system live under studio. Do not create global output or private directories.

## v2.19.0 · Agent motion

[QA and travel](video-recipes.md#agent-motion) use independently editable layers, local fonts and optional nonverbal cues. Two original travel images are available from Media → Shared.

## v2.18.0 · SaaS motion

Nine editable portrait layouts with [timing and customization](video-recipes.md#saas-motion). Label-free counters now respect text alignment. The new standalone network globe works with independent location badges.

## v2.17.1 · Local type

Text and Caption use 39 [local fonts](layers.md#local-typography) with project packing.

## v2.17.0 · Shared media browser

[Media](editor.md#workspace) opens on the searchable shared catalog. Preview before inserting, add positioned study layers, choose five icons for Apps or use the eight independent [MCP graphics](asset-catalog.md#mcp-graphics). The code equivalents are appStrip and mcpGraphic.

## v2.16.0 · Reuse assets and reference shots

Find the eight source videos by filename or action in [Video recipes](video-recipes.md). It separates observed beats from demo timing and links the still references and Flow ending. The [asset catalog](asset-catalog.md) covers shared visuals and effects with the icon and assembly tables. The skill check verifies coverage when files, cue definitions or previews change.

## v2.15.0 · Social and app icons

Media supports filename and label search. The [icon set](social-icons.md) includes 49 separate transparent PNGs, including two TikTok variants. Use socialIcon for a 160 px Image layer with no corner clipping.

## v2.14.0 · Automatic background music

Use private Bed audio and keep the user’s maximum across music replacements. The editor and CLI scan Voice locally for pauses. See [Music and speech](voice.md#background-music). The Flow preview uses the shared mark on installations without a local portrait.

## v2.13.0 · Interface motion

The 11.23-second reference uses calendar digits, a collapsing voice panel, hover colors and a dragged photo edge. Use [Interface motion](interface.md) to retime its three editable scenes or build with individual tiles and controls. Keep the portrait export format.

## v2.12.2 · Shared visual checks

Every shared visual must appear in an indexed assembly guide or the standalone list. Run npm test after changes.

## v2.12.1 · Assembly guides

For shared assets made of connected parts, follow assets/README.md. Read the assembly guide before reuse. When sharing or changing a set, write or update assets/assemblies/<set-id>.md, link it in the asset index and check the assembled pose and motion.

## v2.12.0 · Empty workspace

The editor and CLI work with empty projects, private and out folders. Built-in previews use shared art and effects. Use node studio.js help for the demo sources. Supply private narration for new films. The starter template and reusable Flow and SVG helpers live under studio/. The legacy preset accepts an empty scene list.

## v2.11.0 · Asset library

Check shared assets first. Create new media privately per project. After review, copy newly created reusable visuals and verified nonverbal sound effects to assets. Preserve originals. Never share voices, music, mixed audio or private materials. See [Asset library](assets.md).

## v2.10.0 · Continuous motion

Give each action a visible consequence and carry an object into the next shot. A sequence of identical entrances and four separate static poses felt disconnected. See [Motion parts](parts.md) for the revised demo. Review intermediate frames around interactions and cuts, including legibility while elements move.

## v2.9.0 · Independent motion parts

Build inserts individual components or complete layouts as separate layers. Preserve each element for reuse. See [Motion parts](parts.md).

## v2.8.0 · Shared production guidance

- [Editor and examples](editor.md) covers tool search, canvas import, sample URLs, source dependencies and export checks.
- [Layer guide](layers.md) covers all seven dashboard modes and precise Flow timing. Keep the portrait ending free of captions.
- Verify shared routes and relative links when updating any project skill.

## v2.7.0 · Optional external narration

See [Voice](voice.md) for workspace and process controls. Never switch automatically based on the host name.

## v2.6.0 · Dashboard transitions

Use dashboard-effects.js for the four additional modes. See demo:effects and the dashboard skill for their timing, label formats and image slots.

## v2.5.0 · Dashboard motion

The dashboard reference combines an assembly, tilted close-ups and a pullback. The separate still shows a curved rotating strip. See dashboard.js for panel layout and dashboard-view.jsx for projection. Preserve supplied metrics and adapt the camera path to the requested content.

## v2.4.0 · Signature finish

The caption-free Flow outro now centers the portrait, gathers particles and light into a final glint and ends on black. Use demo:outro for the standalone five-second version. Keep the final spoken word before the closing animation.

## v2.3.0 · Flow ending

As of v2.3.1, keep the Flow ending caption-free unless explicitly requested. Use the supplied portrait and waves and hold through the last frame. When revising an older export, clear the Flow text in the new copy. Preserve spoken captions elsewhere.

## v2.2.0 · SVG illustration

- The user wants independently editable illustrations and text. The study uses separate assets for heads, limbs, devices and the skyline, plus one Vector per word. The white poster and violet palette apply when requested. Refer to [Nova SVG motion](../../nova-svg-motion/SKILL.md) for new artwork.
- Keep vector-motion.js, vectors.js, film.jsx, the inspector, studio/svg-export.js and the generated inventory in sync. The study source lives in studio/draw-study.js. Its generator rewrites assets/visuals/study-*.svg and study-parts.json, so preserve hand edits and use separate names for new art.

## v2.1.0 · Product motion

- Added an optional [3D product workflow](product.md) alongside the existing explainer direction. Use the wide product reference for its choreography and art direction. Keep vertical delivery at 1080 × 1920, 30 fps for this series.
- Product3D, Card3D, Pointer, two entry masks and spatial keys work in the editor and through studio/system/api.js. The product sample includes original Roam artwork and editable cues. Use productShowcase({withVoice:false,withSound:false}) as a clean audio starting point.
- Reviewed the draft for podium shadow placement, label clearance and desk collisions during the fold. Check these again after changing motion or camera settings. The project schema remains 1. Use the upgraded studio to read the new layer types.

## v2.0.0 · Code-first production

- The user wants complete films editable by Codex or Claude without operating the interface. Preserve layers, audio and project files. Use the optional browser only when explicitly useful.
- Default to the clean vertical explainer style in direction.md. Show the idea visually with images, actions, animated focus, diagrams and sound design when appropriate.
- The first motion showcase had effects alone. Narrated examples now need Voice audio, timed captions and verification against the exported mix. User prefers free-only voice options. See voice.md.
- Versioned project migration, inventory sync, editing helpers, code examples and shared Claude routing were introduced with this release. Keep this file editable across syncs.
