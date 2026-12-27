// Original vector cutouts on a common 1000 x 620 drawing board.
// Each bounding box becomes a separate SVG viewBox and a registration point.
import { writeFileSync } from 'node:fs'
const manifest = []
const colors = {
  hair: ['#6542e0', '#25134b', '#0b0620', '#371576'],
  skin: ['#c998ff', '#9552f0', '#6433c1', '#37156f'],
  coat: ['#7744e3', '#35186a', '#150a35', '#0d0723'],
  denim: ['#48258a', '#26104c', '#120829', '#070518'],
  pink: ['#ffa5eb', '#ad56ff', '#7537df', '#341374'],
  violet: ['#b792ff', '#8845fc', '#5322c6', '#230d61'],
  screen: ['#6750c6', '#302062', '#150c35', '#100821'],
  teal: ['#f0feff', '#a0eeff', '#9a6aff', '#6439d7'],
  glass: ['#fcf3ff', '#e1d6ff', '#b9a2ff', '#8c67ff'],
  tower: ['#6631c7', '#8659eb', '#c2b4ff', '#fafaff'],
}
const gradient = ([name, stops]) =>
  '<linearGradient id="' +
  name +
  '" x1="20%" y1="0%" x2="64%" y2="100%">' +
  stops
    .map(
      (v, i) =>
        '<stop offset="' + [0, 0.19, 0.62, 1][i] + '" stop-color="' + v + '"/>',
    )
    .join('') +
  '</linearGradient>'
const defs =
  Object.entries(colors).map(gradient).join('') +
  `
<linearGradient id="rim" x1="0%" y1="0%" x2="52%" y2="98%"><stop stop-color="#fffaff"/><stop offset=".32" stop-color="#b5f5ff"/><stop offset=".57" stop-color="#9251ff"/><stop offset="1" stop-color="#38175d" stop-opacity=".12"/></linearGradient>
<radialGradient id="shine"><stop stop-color="#eeeaff" stop-opacity=".95"/><stop offset=".44" stop-color="#9360ff" stop-opacity=".74"/><stop offset="1" stop-color="#6830ff" stop-opacity="0"/></radialGradient>
<radialGradient id="shade"><stop stop-color="#230459" stop-opacity=".56"/><stop offset="1" stop-color="#661de0" stop-opacity="0"/></radialGradient>
<linearGradient id="face" x1=".24" x2=".68" y1="0" y2="1"><stop stop-color="#1f0848"/><stop offset=".33" stop-color="#5824cb"/><stop offset=".74" stop-color="#975ff9"/><stop offset="1" stop-color="#b6e5ff"/></linearGradient>
<filter id="aura" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>`
const paint = (c) => (c.startsWith('#') ? c : 'url(#' + c + ')')
function shape(d, c, edge = 3) {
  const base = '<path d="' + d + '"'
  return (
    (edge
      ? base +
        ' fill="none" stroke="#8a54ff" stroke-width="7" opacity=".42" filter="url(#aura)"/>'
      : '') +
    base +
    ' fill="' +
    paint(c) +
    '" stroke="url(#rim)" stroke-linejoin="round" stroke-width="' +
    edge +
    '"/>' +
    base +
    ' fill="#fff" style="mix-blend-mode:soft-light" opacity=".16" filter="url(#grain)" clip-path="url(#mask' +
    seq++ +
    ')"/>'
  )
}
let seq = 0
const ellipse = (x, y, w, h, c, o = 1) =>
  '<ellipse cx="' +
  x +
  '" cy="' +
  y +
  '" rx="' +
  w +
  '" ry="' +
  h +
  '" fill="' +
  paint(c) +
  '" opacity="' +
  o +
  '"/>'
const line = (d, c, w = 3, o = 1) =>
  '<path d="' +
  d +
  '" stroke="' +
  paint(c) +
  '" stroke-width="' +
  w +
  '" stroke-linecap="round" opacity="' +
  o +
  '" fill="none"/>'
function part(name, box, body, animation = {}) {
  const [x, y, w, h] = box
  const art = 'study-' + name + '.svg'
  manifest.push({ name, box, art, ...animation })
  const masks = [
    ...body.matchAll(
      /<path d="([^"]+)" fill="#fff" style="mix-blend-mode:soft-light" opacity=".16" filter="url\(#grain\)" clip-path="url\(#(mask\d+)\)"/g,
    ),
  ]
    .map(
      ([, d, id]) =>
        '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>',
    )
    .join('')
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    '" height="' +
    h +
    '" viewBox="' +
    box.join(' ') +
    '"><title>' +
    name +
    '</title><defs>' +
    defs +
    masks +
    '</defs>' +
    body +
    '</svg>'
  writeFileSync('public/assets/visuals/' + art, svg)
}
for (const [i, x, y, w, h] of [
  [0, 166, 150, 149, 218],
  [1, 286, 75, 122, 284],
  [2, 403, 201, 114, 177],
  [3, 490, 24, 156, 357],
  [4, 644, 152, 103, 213],
]) {
  let windows = ''
  for (let j = 0; j < Math.floor((h - 30) / 55); j++)
    for (let k = 0; k < 2; k++) {
      const lit = (j + k + i) % 3
      windows +=
        '<rect x="' +
        (x + w * (0.22 + k * 0.42)) +
        '" y="' +
        (y + 32 + j * 55) +
        '" width="16" height="23" rx="4" fill="' +
        (lit ? '#ffe3cd' : '#debcff') +
        '" opacity="' +
        (lit ? 0.82 : 0.43) +
        '"/>'
    }
  part(
    'tower-' + (i + 1),
    [x - 6, y - 6, w + 12, h + 12],
    '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="13" fill="url(#tower)"/>' +
      windows,
    {
      blur: 6,
      opacity: 0.72,
      loop: 'Float',
      amount: 5,
      phase: i * 0.19,
      period: 6 + i,
    },
  )
}
part(
  'distant-reader',
  [380, 119, 188, 264],
  shape(
    'M396 356Q390 249 441 222Q412 196 430 158C448 122 497 138 498 177Q503 218 481 224Q531 240 534 360Z',
    'coat',
    0,
  ) + shape('M451 279H549L532 345H433Z', 'hair', 0),
  { blur: 7, opacity: 0.55, loop: 'Breathe', amount: 2, period: 4 },
)
part('left-shadow', [18, 536, 490, 80], ellipse(263, 576, 244, 39, 'shade'))
part('right-shadow', [483, 495, 509, 90], ellipse(737, 541, 253, 42, 'shade'))
// The rear knee is occluded by the front shin and the computer.
part(
  'right-knee',
  [594, 329, 405, 228],
  shape(
    'M625 441C697 429 837 353 904 349C977 340 1013 417 951 474Q865 550 670 534Q585 530 625 441Z',
    'violet',
  ),
)
part(
  'right-hoodie',
  [484, 215, 384, 296],
  shape(
    'M525 389Q552 311 589 279Q619 246 673 254C750 228 821 268 829 337L849 454Q813 502 593 480L601 381Q578 463 532 462C490 461 493 432 525 389Z',
    'pink',
  ) +
    shape(
      'M624 269Q639 338 731 291Q769 274 787 263Q724 213 624 269Z',
      'violet',
      2,
    ) +
    line(
      'M612 354L586 433M676 311L670 365M708 310L711 354',
      '#421476',
      4,
      0.58,
    ) +
    ellipse(667, 363, 5, 8, 'glass') +
    ellipse(711, 355, 5, 8, 'glass'),
  { loop: 'Breathe', amount: 1.5, period: 3.4, pivotY: 89 },
)
part(
  'right-head',
  [621, 94, 232, 229],
  shape('M664 204L656 267C667 295 716 289 725 269L720 215Z', 'skin') +
    shape(
      'M669 210Q631 193 651 140Q671 93 714 120C769 76 841 127 832 193L796 214L677 246Z',
      'hair',
    ) +
    shape(
      'M688 179Q727 143 806 181L796 229Q787 274 746 260Q701 246 692 219C665 231 661 197 686 197Z',
      'face',
    ) +
    shape(
      'M679 193Q647 158 678 131Q695 113 720 125C774 82 845 132 830 205Q813 174 779 175Q742 176 721 153Q716 195 679 193Z',
      'hair',
      2,
    ) +
    line('M673 150Q683 123 715 130M727 122Q787 92 820 152', 'teal', 4, 0.72) +
    ellipse(682, 210, 9, 11, 'shine') +
    line('M718 193L739 197M769 200L786 201', '#220d49', 4, 0.75),
  { loop: 'Nod', amount: 4, period: 3.45, phase: 0.14, pivotX: 31, pivotY: 78 },
)
part(
  'right-sleeve',
  [473, 359, 280, 159],
  shape(
    'M494 429C520 398 619 387 672 378Q693 392 698 439L567 488C495 513 467 466 494 429Z',
    'violet',
  ) +
    shape(
      'M663 387Q697 361 738 398L729 426L674 446Q650 431 663 387Z',
      'skin',
      2,
    ),
  { loop: 'Tap', period: 0.52, amount: 3, pivotX: 16, pivotY: 66 },
)
part(
  'right-laptop',
  [648, 279, 258, 202],
  shape(
    'M668 441L715 433L728 315Q729 295 749 295L870 296Q890 295 887 316L877 442Q876 463 848 461H682Q655 460 668 441Z',
    'screen',
  ) +
    line('M729 312Q732 298 745 298H870', '#ffdaff', 3, 0.76) +
    ellipse(803, 366, 57, 57, 'shine', 0.8) +
    ellipse(803, 366, 19, 19, '#ffffff'),
  { loop: 'Nod', amount: 1.7, period: 3.9, pivotY: 90 },
)
part(
  'right-leg',
  [542, 374, 454, 194],
  shape(
    'M570 475Q657 443 732 400C766 380 802 384 827 409L945 510L898 542L769 461Q700 527 623 541C568 554 529 503 570 475Z',
    'violet',
  ) +
    shape('M859 509L908 474L948 510L894 545Z', 'glass', 1) +
    shape('M882 531Q907 525 931 501Q970 502 980 533L977 544H885Z', 'hair', 2) +
    line('M891 545L975 545', 'skin', 6),
)
part(
  'left-hair',
  [148, 132, 351, 337],
  shape(
    'M209 178Q240 131 313 151C397 160 392 248 425 277C504 346 468 432 377 442L239 437Q126 408 186 324C226 277 160 244 209 178Z',
    'hair',
  ) +
    line(
      'M221 179Q274 125 344 167M387 219Q393 266 432 296Q477 340 454 390',
      'teal',
      5,
      0.87,
    ),
  { loop: 'Nod', amount: 2, period: 4, pivotY: 45 },
)
part(
  'left-shoe',
  [20, 483, 245, 123],
  shape('M211 508L103 504C23 493 12 573 75 587H231Z', 'violet') +
    shape('M82 504Q65 541 84 588H125L120 508Z', 'hair', 1),
)
part(
  'left-legs',
  [104, 417, 434, 199],
  shape(
    'M183 454C220 424 353 484 415 455Q527 427 515 548Q507 595 451 595L192 595C109 595 109 502 183 454Z',
    'coat',
  ) + line('M170 511Q251 473 374 508', '#9667ff', 3, 0.21),
)
part(
  'left-sweater',
  [162, 264, 362, 271],
  shape(
    'M177 445Q181 307 271 297Q387 257 438 316Q484 367 505 448C511 502 475 523 435 515L206 504Z',
    'coat',
  ) +
    line('M356 303Q430 271 484 415', 'teal', 4, 0.75) +
    line('M222 354Q230 394 208 448M391 348L418 435', '#0a0420', 7, 0.55) +
    shape('M233 302Q272 356 355 329L344 290Z', 'violet', 2),
  { loop: 'Breathe', amount: 1.65, period: 4, pivotY: 96 },
)
part(
  'left-head',
  [172, 133, 218, 226],
  shape('M257 253L258 308Q274 346 337 314L321 237Z', 'skin') +
    shape(
      'M205 228Q207 170 277 176L340 220L327 256Q312 262 303 251C287 325 200 295 205 228Z',
      'face',
    ) +
    shape(
      'M193 231Q195 154 267 148Q356 138 369 232L345 282L326 251Q344 230 324 227Q310 224 306 240Q286 236 283 197C266 230 232 229 193 231Z',
      'hair',
    ) +
    line('M200 223Q209 145 287 153Q337 158 355 198', 'teal', 4, 0.9) +
    ellipse(322, 243, 11, 13, 'shine') +
    line(
      'M215 245Q220 250 230 246M258 244Q268 250 276 242',
      '#281058',
      4,
      0.75,
    ),
  { loop: 'Nod', amount: 4, period: 4, pivotX: 59, pivotY: 84 },
)
part(
  'left-laptop',
  [1, 348, 336, 192],
  shape(
    'M21 391Q15 367 46 366L210 367Q235 366 241 387L271 501H305Q334 521 284 522H82Q53 522 49 500Z',
    'screen',
  ) +
    line('M36 373H214Q230 373 235 391', 'teal', 3, 0.7) +
    ellipse(137, 447, 59, 59, 'shine', 0.8) +
    shape(
      'M136 412Q139 438 166 443Q142 448 138 474Q131 449 107 445Q130 440 136 412Z',
      'glass',
      0,
    ),
  { loop: 'Nod', period: 5, amount: 1.3, pivotY: 90 },
)
part(
  'left-arm',
  [168, 406, 359, 132],
  shape(
    'M207 444Q260 427 336 436L445 434C521 423 534 506 462 516L246 514Q195 504 207 444Z',
    'coat',
  ) +
    shape(
      'M263 442Q230 457 206 445Q175 429 186 470Q190 506 264 503Z',
      'skin',
      2,
    ) +
    line('M268 444Q260 473 271 503', 'violet', 9) +
    line('M281 441L419 441', '#9b81ff', 3, 0.66),
  {
    loop: 'Tap',
    amount: 2.8,
    period: 0.42,
    phase: 0.4,
    pivotX: 85,
    pivotY: 52,
  },
)
part(
  'spark',
  [0, 0, 80, 92],
  shape('M40 3Q44 41 76 45Q44 51 40 88Q36 51 4 45Q36 41 40 3Z', 'violet', 0),
  { loop: 'Breathe', amount: 21, period: 1.5 },
)
writeFileSync('study-parts.json', JSON.stringify(manifest, null, 2) + '\n')
