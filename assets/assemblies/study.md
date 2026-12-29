# Study characters and skyline

Use files in assets/visuals/. For one seated reader, keep the body, clothing and laptop pieces with the same left- or right- prefix after study-. Shadows are optional. Towers and the distant reader form an optional background. Spark is a separate optional overlay.

## Rebuild the resting pose

Use a 1080 × 1920 canvas. X increases right and Y increases down. The drawing origin is (80, 689) with scale 0.92 pixels per unit. For box (x, y, w, h), set center to (80 + 0.92 × (x + w/2), 689 + 0.92 × (y + h/2)) and width to 0.92 × w. Preserve SVG padding and aspect ratio. Pivots are percentages from the top left of each box. No mirroring, external masks or parent transforms are required.

Read rows from back to front. The filename identifies the piece. Values follow study-parts.json and vectorPart() in vectors.mjs.

| File | Box x, y, w, h | Pivot X, Y (%) | Motion |
| --- | --- | --- | --- |
| study-tower-1.svg | 160, 144, 161, 230 | 50, 50 | Float |
| study-tower-2.svg | 280, 69, 134, 296 | 50, 50 | Float |
| study-tower-3.svg | 397, 195, 126, 189 | 50, 50 | Float |
| study-tower-4.svg | 484, 18, 168, 369 | 50, 50 | Float |
| study-tower-5.svg | 638, 146, 115, 225 | 50, 50 | Float |
| study-distant-reader.svg | 380, 119, 188, 264 | 50, 50 | Breathe |
| study-left-shadow.svg | 18, 536, 490, 80 | 50, 50 | Still |
| study-right-shadow.svg | 483, 495, 509, 90 | 50, 50 | Still |
| study-right-knee.svg | 594, 329, 405, 228 | 50, 50 | Still |
| study-right-hoodie.svg | 484, 215, 384, 296 | 50, 89 | Breathe |
| study-right-head.svg | 621, 94, 232, 229 | 31, 78 | Nod |
| study-right-sleeve.svg | 473, 359, 280, 159 | 16, 66 | Tap |
| study-right-laptop.svg | 648, 279, 258, 202 | 50, 90 | Nod |
| study-right-leg.svg | 542, 374, 454, 194 | 50, 50 | Still |
| study-left-hair.svg | 148, 132, 351, 337 | 50, 45 | Nod |
| study-left-shoe.svg | 20, 483, 245, 123 | 50, 50 | Still |
| study-left-legs.svg | 104, 417, 434, 199 | 50, 50 | Still |
| study-left-sweater.svg | 162, 264, 362, 271 | 50, 96 | Breathe |
| study-left-head.svg | 172, 133, 218, 226 | 59, 84 | Nod |
| study-left-laptop.svg | 1, 348, 336, 192 | 50, 90 | Nod |
| study-left-arm.svg | 168, 406, 359, 132 | 85, 52 | Tap |
| study-spark.svg | 0, 0, 80, 92 | 50, 50 | Breathe |

Use this module under projects/. Change left- to right- for the second reader.

```js
import { blank, vectorParts, vectorPart } from '../studio/system/api.js'
const side = 'left-'
const layers = vectorParts
  .filter(p => p.name.startsWith(side))
  .map(p => vectorPart(p.name, 0, { duration: 7, effect: 'None', loop: 'Still' }))
export default { ...blank, seconds: 7, layers }
```

## Animate and check

Remove the loop override for each piece that should animate. Keep the left hair and head nods synchronized. The left arm taps around its right end and the right sleeve around its left end. Keep each laptop behind its foreground hand or leg as shown in the table. Use identical originX, originY and unit across a character when repositioning. Apply the same travel offset to every attached part.

For the full animated arrangement without lettering or effects, use vectorScene(0, { words: false, effects: false }) from studio/system/api.js. It places three spark copies at (198, 862), (918, 804) and (965, 745) with widths 56, 42 and 24 pixels. Check neck, sleeve and laptop edges at rest and at maximum nod and tap. Compare with the illustration in demo:svg.
