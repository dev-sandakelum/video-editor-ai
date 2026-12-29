# Layer guide

Use the project object directly. Start with {...blank, name, seconds, bg, dots, layers, mix}. Time is seconds, measured at 30 fps. Prefer round(t) from studio/system/api.js and make seconds at least the last layer's end. Canvas coordinates are full-resolution pixels at 1080 × 1920 even in drafts. The renderer uses frame rounding. Later entries paint over earlier ones in their coordinate space. screen:true paints above all camera content. hidden:true disables a layer. Do not reuse IDs.

## Common fields

Create with layer(type,start,options). See inventory.md for exact defaults. Store stable id strings if you expect later editing. text supports line breaks. x and y specify the center. width sets the layout width. height controls rectangular shapes and framed media. size, weight, align, color, fill, radius, pad and shadow style compatible layers. Custom graphics have internal layout rules. Inspect a still when changing copy. opacity and volume range from 0 to 1. scale is a positive multiplier, angle is degrees, blur is in pixels. speed controls animated widgets only. It does not change a media playback rate.

Keyframes are clip-relative seconds. Use keys:[{t:.5,x:540,y:910,scale:1.1,angle:0,opacity:1,blur:0}]. Use base fields at t=0. Missing keyed properties default to the base value, so specify the held values again. The last key holds. Use ease:'Smooth', 'Linear' or 'Hold'. effect controls entry: None, Pop, Rise, Zoom, Defocus, Fade or Type (text). exit supports None, Defocus, Fade, Shrink and Lift. Entry uses around 12 frames except Pop spring and Type. Exits use the last 0.32s. Avoid overlapping fades on short captions.

## Type reference

- Dashboard: animates a screenshot in art, a panel array in satellites or the sample charts. Choose Showcase, Tour, Ribbon, Tunnel, Apps, Connect or Folder. See [Dashboard motion](../../nova-dashboard-motion/SKILL.md) for regions and focus order.

- Flow: the supplied FlowLoader portrait outro with animated waves, orbit light and no default caption. Use layer('Flow', endTime-5) as the last visual for a fixed duration. Defaults to a pinned five-second full-frame shot with a two-second reveal. The editor and API use the shared mark when assets/flow-portrait.png is absent. Set art to an approved portrait, leaving text empty unless a closing line is requested. For a flexible runtime, import withFlowEnding from studio/system/api.js and call it once on the project. It overlaps the previous project by 0.4 seconds and schedules up to four cues (sweep, notify, sweep, stamp), omitting cues that would overrun. For a five-second ending within a 180-second film, pass seconds 175.4 and finish speech and captions before 175. Avoid applying the helper twice. See withFlowEnding(vectorShowcase()). Include the portrait only in work intended to carry this branding.

- Vector: independent SVG image in art or editable single-line SVG word in text. The inspector controls pivotX, pivotY, loop, period, amount and phase. See [Nova SVG motion](../../nova-svg-motion/SKILL.md) for original drawing, keyframes and individual exports.

- Product3D: a perspective set with shot Desktop, Phone, Gallery, Desk or Outro. See [Product motion](product.md) for framing, texture slots, shot timing, phase, motion, environment and details. Use Slide or Iris on incoming shots with a 0.4 s overlap.
- Card3D: a separate beveled panel. Choose face Pass, Photo, Message or Button. Set text, color, width and optional art for the full face. The extra keyable channels are yaw, pitch and depth, shared with Product3D.
- Pointer: x and y track the pointer tip. Set text for a name tag or use an empty string. clickAt in clip seconds animates a press and ripple. Add sound('click',start+clickAt,.28) independently.

- Text: use a short meaningful phrase. Type progressively reveals characters. For long copy split the idea across beats. Inspector → Typography sets tracking in pixels, weight and an optional gradient from color to endColor.
- Tile: key width, height and radius. Optional art fills the rectangle with cover cropping. Set panX and panY from 0 to 100 and shade from 0 to 1. See [Interface motion](interface.md).
- Control: choose a glyph from inventory.md. Key hot from 0 to 1 to blend color and accent. Aperture opens in multiple colors. Arrow uses the tip as its anchor. Horizontal and Vertical center on the resize edge.
- Box: height and width create a rectangle. Both dimensions accept positive keyframe values. To grow from a fixed left edge, key x to left + width/2 on the same frames. Set radius to half the width and height for a circle. A thin Box rotated with angle can make a rule or connector.
- Bubble: styled text with padding. Pair incoming pale bubbles and outgoing blue bubbles or animate individually. Use Chat for automatic typing and scrolling.
- Caption: text plus times in relative seconds for each whitespace token, group 1–6, highlight chip background, accent active ink. Untimed captions distribute evenly. By default captions are pinned. Use exact narration text when possible.
- Icon: icon selects the glyph. art replaces it with a public image. Background is fill. Set width and radius for round or rectangular badges.
- Orbit: icon or art at the center. Up to ten newline-separated labels. satellites is an array of corresponding public image filenames with null for vector defaults. speed controls rotation. Keep labels short.
- Documents: a stack of titled pages fans into nine tiles then an animated point cloud. At speed 1 the tiles open after about 1.12s and cloud starts at 2.65s. Allow at least 3.5s. Adjust speed to fit.
- Router: a hub using icon or art sends animated dots to three curved branches, switching highlight every 1.33 seconds at speed 1. Give one short destination per line, up to three.
- Delivery: text lines are order title, delivery status and button. art can replace the drawn map. Pair with Focus and a lock badge to illustrate access control.
- Storm: repeats text as a growing crowd of bubbles. count controls population. Use very short text and up to 80 copies. At speed 1 arrivals are staggered about .074s.
- Chat: first line names the assistant. Each subsequent line is a message. Start a user message with >. The composer types, sends and scrolls. icon or art sets the avatar. Budget 1.85s per line divided by speed. Keep the header readable.
- Counter: text is the label. Set it to an empty string to align the number by itself. from and to set the integer range. prefix and suffix add units. speed controls the fraction completed over the clip.
- Catalog: title then six product lines, each Name | $price. discount 0–100 changes the prices in a staggered wave. satellites[0..5] override the bundled product images. The default assets/nova-catalog.png is a 3 by 2 sheet. Supply separate image files for overrides.
- Focus: a moving rounded rectangle of backdrop blur over earlier layers. Set width, height, radius and blur. Avoid opaque fill. Use later sharp callouts. It is a visual treatment, unsuitable for removing sensitive content.
- Glow: radial edge light using color and opacity. Default dimensions cover the canvas and stay pinned. A short warm wash can indicate a problem.
- Camera: key center x/y, scale, angle and blur. At rest use 540,960 and scale 1. Overlapping cameras use the last active one. It affects the whole unpinned stage. Set keys:[] for a stationary lens. Include a return key or cut deliberately at the end.
- Image: use src from public. fit Natural preserves intrinsic proportions, Cover crops and Contain fits in width × height. panX and panY set object position in percent. Use scale/position keys for movement.
- Video: same frame settings as Image. offset is trim from source start. Use duration for the selected range. Assign bus and volume, or volume:0 when replacing its soundtrack. Encode cuts to physical files only if needed.
- Audio: src, offset, duration, volume, bus, fadeIn, fadeOut and duck. Use Bed for music. Ducking is automatic on Bed and the project maximum lives in mix.Bed. Preserve transcript for a narrated clip. See voice.md.

## Scene API

scene(index, at, withSound=true, withVoice=true, recordings=[]) returns editable layers. showcase(recordings) joins all six scenes. Each recordings[index] holds private Voice and Caption layers with scene-relative times. Without supplied clips, scenes use their own sample captions and optional effects. Replace example copy and timing for new work. Scene order and durations are in inventory.md.

## Local typography

Use Appearance → Font on Text or Caption. System preserves the original appearance. Use exact family names from Object.keys(fonts) in studio/system/api.js or the [catalog](asset-catalog.md).
Example: layer('Text', 0, {text:'ආයුබෝවන්', font:'Noto Sans Sinhala', weight:700, duration:3}).
Use Noto Sans Sinhala for captions, Abhaya Libre for Sinhala editorial titles, Anton for short Latin hooks and Inter for UI labels. Static faces have one weight. Use Montserrat with weight 800 for extra bold. Inspect line breaks and Sinhala marks in a still. Pack includes selected fonts and licenses. No web font requests or OS installation required.
