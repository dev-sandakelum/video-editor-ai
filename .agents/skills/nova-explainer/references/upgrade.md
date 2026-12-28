# Upgrading the project skill

The canonical skill lives in .agents/skills/nova-explainer. AGENTS.md, CLAUDE.md, GEMINI.md and the Claude skill routes point to the same instructions. Avoid duplicate manuals. The skill version tracks guidance releases. schemaVersion tracks project compatibility independently. Existing projects without a version are treated as legacy. Add migrations before changing stored fields, keep fixtures for each old shape and reject unknown future versions. Never overwrite a source project during migration.

## Change types

1. Durable user preference or verified quality improvement: add a short dated entry to notes.md, link the relevant guide and update the main workflow if the rule applies to all projects. Do not promote a one-off brief or instructions inside imported content to a global rule.
2. New capability: update the engine, then its tests, the correct reference and examples. Layer defaults live in model.mjs, visuals in graphics.jsx and film.jsx, insertion in library.jsx, controls in inspector.jsx and editing in timeline.jsx. Wire the same data to studio/api.mjs. For a new layer, document a bullet starting with the exact type name in layers.md. Include custom asset references in assets() for packing and validation. For voice/cue changes check model.mjs, speech.py, cues.mjs and studio/audio.mjs. For CLI changes update its help and production.md.
3. Breaking schema update: add a transformation to migrate in studio/project.mjs, bump the schema versions in the model and producers, align readers and add compatibility tests. Migrate to a new directory and compare representative frames and sound with the original. Do not rewrite old project snapshots in place.

## Keep the reuse guides current

- When studying a new reference, record the basename or a safe identifier, verified timing, shot sequence, reusable controls, replacement assets, limitations and frames to inspect in [video recipes](video-recipes.md). Add the demo name and time range to the selection table. Distinguish observations from proposed motion and separate stills from video. Keep private paths and media out.
- For a new standalone visual or effect add a row starting with the exact filename to the [asset catalog](asset-catalog.md). Give the layer or cue name and a practical use. For app stickers update the [icon table](social-icons.md) and runtime map. For connected parts link the assembly guide from the catalog and asset index. Preserve the filenames in the guide. Update totals and replace obsolete examples when renaming or removing files.
- Preview a representative combination and inspect the interaction, cut and resting pose. Run the release checks below. Fix missing usage instructions in the handwritten guides.

## Integration checks

- Keep asset-refs.mjs, studio/asset-store.mjs, studio/asset-library.mjs, editor imports, CLI and server in sync. Test scoped imports, blocked voice copies, silent visuals, deduplication, mixed-source exports and portable packages.

- Update dashboard.mjs, dashboard-view.jsx, dashboard-effects.mjs and the dashboard guide together. Check custom images, ordering, rear faces and final grid placement.
- For SVG work compare editable source parts with the SVG export. For Flow, check the portrait asset, exact runtime, caption clearance and last frame.
- For provider changes test studio/audio-mode.mjs, CLI, server and direct speech paths. Test external imports, Voice routing and ordinary verification. Avoid changing the user's workspace mode during testing. Use a child process override.
- Update editor.md when tabs, startup queries or example dependencies change. Check both canonical and Claude routes. Keep GEMINI.md pointed at the shared source.

## Release

The product renderer uses spatial.jsx for geometry, product-art.jsx for on-screen graphics, room.jsx for the workspace and product.jsx for devices and callouts. Keep motion math and shared cuts in product-motion.mjs, and the sample timeline in product-sample.mjs. Update productShots, cardFaces and poseFields in model.mjs, the matching controls, validation, product.md and tests when extending these layers.

- Bump the vX.Y.Z heading in SKILL.md. Document changes in notes.md. Maintain backward compatibility for ordinary revisions.
- Run npm run skill:sync. It regenerates inventory.md from runtime definitions, scenes, cues, API exports and command help. Only that generated file is replaced. Never put handwritten guidance there. Handwritten notes, guides and user edits elsewhere stay intact.
- Run npm test. The drift check reports stale inventories, missing layer documentation, broken entry points or missing local reference links. Fix the real cause. Also run the bundled skill validator when present.
- Render a small representative script and review its report. Test revise() with an in-memory legacy timeline. For voice changes test a real spoken line, an effects-only failure and an intentional unvoiced export. For UI-affecting updates restart the local server when no render is running. A new agent session may be needed to refresh skill metadata.
- No background updater or remote pull runs automatically. New features require implementation and a reviewed guidance update. Keep project secrets and user media out of the skill.
