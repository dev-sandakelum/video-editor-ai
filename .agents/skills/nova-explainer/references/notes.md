# Studio notes

## v2.1.0 · Product motion

- Added an optional [3D product workflow](product.md) alongside the existing explainer direction. Use the wide product reference for its choreography and art direction. Keep vertical delivery at 1080 × 1920, 30 fps for this series.
- Product3D, Card3D, Pointer, two entry masks and spatial keys work in the editor and through studio/api.mjs. The product sample includes original Roam artwork, recorded speech, timed captions and editable cues. Use productShowcase({withVoice:false,withSound:false}) as a clean audio starting point.
- Reviewed the draft for podium shadow placement, label clearance and desk collisions during the fold. Check these again after changing motion or camera settings. The project schema remains 1. Use the upgraded studio to read the new layer types.

## v2.0.0 · Code-first production

- The user wants complete films editable by Codex or Claude without operating the interface. Preserve layers, audio and project files. Use the optional browser only when explicitly useful.
- Default to the clean vertical explainer style in direction.md. Show the idea visually with images, actions, animated focus, diagrams and sound design when appropriate.
- The first motion showcase had effects alone. Narrated examples now need Voice audio, timed captions and verification against the exported mix. User prefers free-only voice options. See voice.md.
- Versioned project migration, inventory sync, editing helpers, code examples and shared Claude routing were introduced with this release. Keep this file editable across syncs.
