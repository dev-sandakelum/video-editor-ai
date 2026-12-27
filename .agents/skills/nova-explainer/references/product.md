# Product motion in Nova

Use this guide for a product video with animated interfaces, rotating devices, a studio set and a clean logo finish. The supplied reference moves from a blue desktop to a pink phone, a dark browser gallery, then a bright office and an overhead phone close-up. Its source dimensions and song are specific to that file. Use original graphics or approved assets, and keep the 1080 × 1920, 30 fps timeline. Reframe the objects around the vertical center. Leave a clear area for narration captions.

## Start from the editable demo

Run these commands in the studio root. Each write creates a fresh output directory by default.

```powershell
node studio.mjs inspect examples/product.mjs
node studio.mjs check examples/product.mjs
node studio.mjs still examples/product.mjs --at 7.6 --draft
node studio.mjs render examples/product.mjs
```

Read product-sample.mjs for the five-shot recipe and examples/record-product.mjs for the voice script. The default productShowcase() uses recorded public audio and can render offline with local dependencies. With authorized sample copy changes, the recording recipe sends the six lines to Edge and rebuilds examples/product-voice.json. For a different product write a new projects/ script and create fresh speech. productShowcase({withVoice:false}) omits both narration and captions. withSound:false removes the sample cues. Replace all fictional data, including the small card labels and the final logo. The example uses static illustrations on some faces. Supply your own screen imagery for a different app.

## Build a shot from scratch

Save a trusted module under projects/ using this pattern. The example below includes its own narration. See voice.md for the local speech engine and production.md for import and pack.

```js
import { blank, layer, narrate, sound } from '../studio/api.mjs'
const voice = await narrate({
  text:'Turn your phone for a wider view.', start:.35, slot:4.2,
  style:{y:1570, size:54, color:'#152452'},
})
export default {
  ...blank, name:'Wide view', dots:false, seconds:5,
  layers:[
    layer('Product3D', 0, {
      id:'hero', shot:'Phone', color:'#dc377b', backdrop:'#ffadda',
      duration:5, text:'Roam\nAmalfi Coast\nPlan a trip',
      keys:[{t:1,depth:64,pitch:-3},{t:3.6,depth:0,pitch:0}]
    }),
    layer('Card3D', .45, {
      id:'confirmation', face:'Message', text:'Trip saved\nJust now',
      width:320, x:812, y:492, yaw:-15, duration:1.1, exit:'Shrink'
    }),
    sound('pop',.45,.2),sound('sweep',2.18,.25),...voice
  ]
}
```

## Set up the shot

Product3D uses a 1080 by 1920 internal stage at x 540 and y 960. Set color for the product accent, backdrop for the set and environment:false for compositing over other layers. Use details:false to hide glass orbs or the Desk dock. A shot is a grouped object. Use separate Card3D, Pointer, Text, Image, Video and Camera layers to control foreground props or backgrounds. The built-in sets use depth, perspective, front and back faces, rounded side walls and authored shadows in Chrome. They do not import meshes or provide arbitrary 3D world simulation.

- Desktop mounts a screen on a pedestal. Start with a main view, then stagger additional panels by 6–10 frames. Add a click while the button is steady.
- Phone rotates once and rolls to landscape. The turn runs from 26% to 72% of the cycle. The screen switches while facing away. Allow time to read each orientation. A short soft blur peaks during the fast turn.
- Gallery pitches and yaws a three-panel browser against blurred colors. Move separate Card3D layers on opposing paths. Vary depth at the crossing and let them settle at the other corners.
- Desk includes a wall clock, board, window, keyboard and mouse. The screen opens at 4–21%, splits into three layouts around 35–50%, then folds to the tabletop at 56–83%. The camera moves overhead at 52–94%. Budget about 7 s. The room and device share coordinates. Avoid extreme yaw or pitch during contact.
- Outro presents a centered mark, brand and line two as a tagline. Use a white backdrop and a 2–4 second hold. Its animation uses phase and the usual flat transforms.

Product3D text takes a brand, destination title and action on separate lines for the built-in travel example. Import custom art with importAsset(file). art is a public filename for the whole screen, or the logo on Outro. satellites[0] is the brand mark, [1] overrides portrait and [2] overrides landscape. Use null for an unused slot. The screen uses a center cover crop. Prepare roughly 796×480 for Desktop or Desk, 796×556 for Gallery, 414×870 for portrait and 870×414 for landscape or higher-resolution equivalents. Use art and satellites together when making a responsive app. Project validation and pack include each file. These slots take images. Video remains a separate timeline layer.

## Animate

- Key yaw and pitch in degrees, depth in local pixels and angle for in-plane rotation. Positive depth moves towards the viewer. perspective defaults to 2100 px and accepts 1200–6000. Keep depth at least 1000 below perspective. Use modest changes and inspect edges. Camera affects the composed shot and all unpinned layers.
- By default speed 1 spans the choreography across the clip. Set phase between 0 and 1 to start later, cycle in seconds to set a fixed running time, or 0 to fit. motion:false holds the specified phase on Product3D. Use phase .29 for an open desktop in Desk, .5 for the triple layout or 1 for the overhead phone. splitClip preserves cycle and phase. Position, yaw, pitch and depth use normal key interpolation independently of the shot clock.
- Card3D faces are Pass, Message, Photo and Button. Use title and optional subtitle on separate lines. Use art for a custom full face. Width controls the entire object. Animate the card with transform keys. Place it later in the layer list for foreground stacking. Different layers have independent projection and draw order.
- Pointer takes a label, color and clickAt in local seconds. Key its X and Y with the tip over the target just before the click. Add a sound at the absolute click time. The ripple lasts .42 s. Move the associated audio if the click is retimed.
- Use effect:'Iris' to open from the center or effect:'Slide' to reveal from the right. Start the incoming shot .4 s before the old shot ends. Place it after all outgoing artwork. End pinned overlays separately. Keep a readable hold between quick movements.

## Verify

Check early, middle and final frames of each move. Look at card overlaps, landscape text, the phone back, shadows, keyboard clearance, physical contact and the edge of the set. Keep captions readable on light and dark backgrounds. Check actual speech in report.json and listen to uncertain words. The demo brand Roam may transcribe as Rome. Do not silently remove narration. For deliberate sound-only videos omit voice and use --no-voice. Keep effects on Effects and any supplied soundtrack on Bed with ducking. Never recreate a reference recording.
