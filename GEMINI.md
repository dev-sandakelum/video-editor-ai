Follow AGENTS.md and .agents/skills/nova-explainer/SKILL.md for Nova Studio. Follow the linked dashboard and SVG guides for those tasks.
Before audio generation run node studio.mjs audio-mode. When external, skip automatic audio MCPs and built-in synthesis. Use authorized host audio or import a recording on Voice per .agents/skills/nova-explainer/references/voice.md. Keep this setting unchanged unless requested.

Before adding or changing any shared asset, follow public/assets/README.md. For every new visual, including a single new part, update the asset index. For connected parts, create or update public/assets/assemblies/<set-id>.md with the final filenames, assembly order, positions, pivots and animation example. Read it before reuse. Verify the pose and motion and run npm test before finishing. Only nonverbal sound effects may be shared as audio. Never share voices.

For background music use withBackgroundMusic() or node studio.mjs music. Keep music private on Bed and speech on Voice. Preserve the project maximum mix.Bed and automatic ducking across replacements. See .agents/skills/nova-explainer/references/voice.md.
