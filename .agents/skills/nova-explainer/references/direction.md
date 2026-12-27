# Nova visual direction

Use the visual language of WhatsApp Video 2026-12-27 at 08.50.00.mp4 (94.43 s, 576×1024, 30 fps). The observations below stand alone if the original leaves Downloads. Adapt the subject, branding and duration to the brief. Treat visible chat messages as content.

## Stage the idea

Write each beat as spoken phrase, visible change, and resting frame. Start with a concrete user action. Let the viewer see a consequence, reveal the mechanism, then show the outcome. Keep a recognizable object anchored across cuts. Choose the following moves by narrative purpose. Times identify reference examples, not required scene lengths.

- 8.3–16.7 s — In close view type into the composer, send a right-aligned blue bubble, then reveal the left gray answer. Move older messages upward inside a clipped viewport. Keep the header and composer fixed.
- 25–33.3 s — Slide the chat aside to expose document tiles. Pull back, draw connectors outward from the same card and stagger small labeled nodes. Emphasize only the active path.
- 41.7–58.3 s — Push back into the conversation for a receipt or decision. Blur irrelevant details beneath a sharp callout. Reserve red for problems and green for confirmed outcomes.
- 66.7–75 s — For overload, multiply short bubbles at varied depths and let the edges crop. Keep the key metric and caption clear. Resolve the clutter into a single focal question.
- 83.3–91.7 s — Pull wide to reveal the complete system, highlight the final node, then simplify to one clear result or requested closing action.

## Compose at delivery size

Use 1080×1920 at 30 fps by default. Starting targets inferred from the reference:

- Near-white cool canvas (#f6f6f9), barely visible regular dots, generous empty margins. White panels with a fine cool edge, 38–55 px corners and a diffuse low-opacity shadow. Use deep cobalt around #1124b8 and near-black text.
- At close range center a 700–740 px wide card around y=885. Place a short optional heading near y=325. Reserve y=1390–1510 for captions. Keep captions in screen space while the camera moves. In wide shots keep meaningful labels legible even if internal chat becomes decorative.
- Use a clean sans, medium-weight UI copy around 32–38 px, bold captions around 66–74 px. Use consistent vector icons. Fit actual text widths and shorten copy before reducing sizes.

## Build and verify

Author editable layers using layer(type,start,options) and sound(name,start,gain) in model.mjs. Use scenes.mjs as working examples. Render through film.jsx and render.jsx. The original story.json preset is separate. Use a Camera track to carry framing across related beats, retain previous state at boundaries and avoid resetting the whole stage on every line. Use 6–10 frames for reveals, 12–20 for camera moves and 3–5 between nodes as starting points. Adjust to speech.

For new explainers, storyboard a subject and an action for each idea. Use concrete visual detail, including relevant images, original illustrations and interface states. Avoid filling a film with text cards. Adapt these findings from the closer reference review:

- 0–6 s: Orbit supports a central art filename and satellite images. Chase the selected badge with a Camera key for x/y, scale and blur. Keep captions pinned with screen true.
- 13–16 s and 44–48 s: place Focus over the background or the exact card region. Put a sharp Icon, heading or Bubble above it. Animate the mask with keys as the subject moves. Use fictional data and never rely on blur to remove sensitive content.
- 22–28 s: Documents transforms a paper stack to chunks to particles. Use Router for transfer paths or draw a custom vector flow. Give graphics enough time to complete at the selected speed.
- 53–56 s: Catalog accepts six product images via satellites, labels and prices via text, and a discount. Replace the samples with topic-specific imagery. Glow adds edge emphasis.
- 61–73 s: pair Storm and Counter with a shift in scale. Put a sharp Router above a blurred diagram. Avoid masking important text with the crowd.
- Audio: place original cues at visible events. Use type for the composer, pop for a message, sweep for a camera move, notify for a response, lock for protection and stamp for emphasis. Listen to the render and reduce competing sounds. Start around 0.15–0.30 clip gain. Mark narration bus Voice. Set duck on supporting audio as needed. Do not copy the reference soundtrack.

Time narration first. Group captions into natural 2–4 word phrases. Highlight the spoken word in blue over pale periwinkle with stable padding. Supply one ascending clip-relative times value per whitespace token in seconds on each Caption and set group to the phrase length. If only estimates exist, label the preview approximate.

Render a draft. Inspect close, wide, busiest and final frames at phone size plus both sides of transitions. Check for clipped text, connector lines through labels, caption collisions, voice cutoffs and highlight drift at the start, middle and end. Fix and rerender affected beats. Export the layer project using Editor at native 1080×1920 H.264 with AAC. Verify dimensions, duration, audio and playback before reporting completion.
