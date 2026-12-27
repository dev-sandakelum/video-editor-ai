import fs from 'node:fs'
const svg = (name, body, w = 200, h = w) =>
  fs.writeFileSync(
    'public/assets/visuals/parts-' + name + '.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      w +
      '" height="' +
      h +
      '" viewBox="0 0 ' +
      w +
      ' ' +
      h +
      '">' +
      body +
      '</svg>\n',
  )
const lin = (id, a, b) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
function mesh(name, base, spots) {
  const defs = spots
    .map(
      ([color, x, y, r], i) =>
        `<radialGradient id="m${i}" cx="${x}" cy="${y}" r="${r}"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
    )
    .join('')
  svg(
    name,
    `<defs>${defs}</defs><rect width="1080" height="1920" fill="${base}"/>` +
      spots
        .map((_, i) => `<rect width="1080" height="1920" fill="url(#m${i})"/>`)
        .join(''),
    1080,
    1920,
  )
}
mesh('mist', '#f9faff', [
  ['#ccdfff', 0, 0.05, 0.49],
  ['#ceddff', 0.96, 0.88, 0.5],
  ['#fff', 0.57, 0.39, 0.65],
  ['#d3e1ff', 0, 0.74, 0.23],
])
mesh('bloom', '#fff5fa', [
  ['#f898c8', 0.17, 0.24, 0.53],
  ['#ba70fd', 0.94, 0.47, 0.58],
  ['#8770f8', 0.31, 0.62, 0.5],
  ['#879bfa', 0, 0.79, 0.41],
  ['#df76ff', 0.7, 0.55, 0.34],
  ['#ffcae5', 0.95, 0.91, 0.29],
])
svg(
  'core',
  `<defs>${lin('g', '#4759ff', '#ce04f2')}<radialGradient id="h" cx=".76" cy=".26" r=".78"><stop stop-color="#ff73c9" stop-opacity=".85"/><stop offset=".65" stop-color="#8626f6" stop-opacity=".2"/><stop offset="1" stop-color="#4314ba" stop-opacity=".6"/></radialGradient></defs><circle cx="100" cy="100" r="100" fill="url(#g)"/><circle cx="100" cy="100" r="100" fill="url(#h)"/>`,
)
svg(
  'mic',
  `<defs>${lin('b', '#8cdfff', '#133be5')}${lin('h', '#ffffff', '#ffffff00')}</defs><path d="M100 200v38m-46 3h92M21 110v13a79 79 0 0 0 158 0v-13" stroke="#101734" stroke-width="15" stroke-linecap="round" fill="none"/><rect x="43" y="2" width="114" height="173" rx="57" fill="url(#b)"/><rect x="56" y="12" width="47" height="139" rx="24" fill="url(#h)" opacity=".7"/><path d="M128 62h28m-28 20h28m-28 20h28" stroke="#224ab0" stroke-width="7" stroke-linecap="round" opacity=".7"/>`,
  200,
  254,
)
svg(
  'arrow',
  `<path d="M16 13 Q13 4 23 9 L175 113 Q184 121 171 125 L107 132 L72 187 Q66 195 62 182 Z" stroke="white" stroke-width="11" stroke-linejoin="round" fill="#10142a"/>`,
)
svg(
  'mark',
  `<defs>${lin('g', '#63bcff', '#173aff')}</defs><g fill="url(#g)"><rect x="8" y="56" width="43" height="136" rx="21"/><rect x="78" y="8" width="43" height="184" rx="21"/><rect x="148" y="94" width="43" height="98" rx="21"/></g>`,
)
svg(
  'blade',
  `<defs>${lin('g', '#a4ceff', '#1943ff')}</defs><path d="M100 4Q103 94 196 100Q103 104 100 196Q96 104 4 100Q96 94 100 4" fill="url(#g)"/>`,
)
svg(
  'sun',
  `<defs><radialGradient id="g" cx=".3" cy=".2" r=".8"><stop stop-color="#ffffee"/><stop offset=".55" stop-color="#ffe369"/><stop offset="1" stop-color="#ffb024"/></radialGradient></defs><circle cx="100" cy="100" r="99" fill="url(#g)"/>`,
)
svg(
  'peak',
  `<defs>${lin('sky', '#ffaf8c', '#fff4c6')}</defs><path fill="url(#sky)" d="M0 0h660v94H0z"/><circle cx="445" cy="42" r="29" fill="#fff7e0"/><path fill="#dd767c" d="M0 58L100 12l80 36 87-27 123 47 111-44 50 20 109-38v88H0"/><path fill="#6d4b9f" d="M0 33l81 16 36 25 89-42 132 44 90-20 73 12 85-34 74 5v55H0"/><path fill="#2f2d68" d="M0 85L160 65l113 23 74-10 50 8 137-23 59 9 67-10v32H0"/>`,
  660,
  94,
)
svg(
  'cuts',
  `<g fill="none" stroke="#10205f" stroke-width="12" stroke-linecap="round"><circle cx="45" cy="47" r="27"/><circle cx="45" cy="153" r="27"/><path d="M66 66l114 102M66 135L180 32"/></g><circle cx="105" cy="100" r="14" fill="#418aff"/>`,
)
svg(
  'tick',
  '<circle cx="100" cy="100" r="95" fill="#00b988"/><path d="M52 100l31 33 65-69" stroke="white" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
)
const people = [
  [
    '#ffcb99',
    '#f49783',
    '#fab582',
    '#542434',
    '#4c57eb',
    'M48 103Q21 25 89 22Q159 4 150 108L137 82Q113 80 89 56Q70 81 53 85Z',
  ],
  [
    '#b8fff2',
    '#35beb7',
    '#ad6043',
    '#281d32',
    '#ffad32',
    'M47 92Q22 71 38 46Q35 23 63 22Q83 1 103 20Q130 5 142 32Q169 40 150 91L133 68Q116 74 107 57Q75 73 59 62Z',
  ],
  [
    '#d4d3ff',
    '#a08ceb',
    '#ffcb97',
    '#171d44',
    '#287b9e',
    'M43 113Q15 27 88 20Q162 12 155 118L140 86L133 60L127 78L73 73L70 55L61 83Z',
  ],
  [
    '#fee88f',
    '#ffab66',
    '#8a463c',
    '#241828',
    '#fc7265',
    'M46 112Q19 30 93 23Q178 7 148 110L135 78Q114 82 90 49L63 79L51 109Z',
  ],
  [
    '#ffd1e1',
    '#f680c2',
    '#f0ad83',
    '#b34233',
    '#742dd6',
    'M43 100Q25 61 47 42Q39 24 82 25Q129 3 145 48Q169 66 149 105L128 67Q99 88 65 64Z',
  ],
  [
    '#b6dafa',
    '#6680ef',
    '#d08258',
    '#241e46',
    '#104239',
    'M42 99Q26 44 60 35L48 21Q68 24 89 18Q149 5 151 70L146 100L134 69Q104 51 61 66Z',
  ],
]
people.forEach(([a, b, skin, hair, shirt, path], i) => {
  const back =
    i === 2 || i === 0
      ? '<rect x="40" y="30" width="120" height="145" rx="55"/>'
      : i === 3
        ? '<circle cx="128" cy="33" r="33"/>'
        : ''
  const glasses =
    i === 1 || i === 5
      ? '<g fill="none" stroke-width="4" stroke="#2a1e39"><circle cx="74" cy="98" r="16"/><circle cx="123" cy="98" r="16"/><path d="M90 96h17"/></g>'
      : ''
  svg(
    'face' + i,
    `<defs><clipPath id="c"><circle cx="100" cy="100" r="95"/></clipPath>${lin('bg', a, b)}</defs><circle cx="100" cy="100" r="100" fill="white"/><g clip-path="url(#c)"><rect width="200" height="200" fill="url(#bg)"/><g fill="${hair}">${back}</g><path fill="${shirt}" d="M13 204Q20 147 98 147Q179 147 187 204"/><g fill="${skin}"><rect x="81" y="122" width="38" height="46" rx="17"/><circle cx="55" cy="102" r="13"/><circle cx="144" cy="102" r="13"/><rect x="55" y="40" width="89" height="107" rx="44"/></g><path d="M81 141Q99 156 119 141V149Q94 163 81 154" opacity=".15"/><path d="${path}" fill="${hair}"/><path d="M68 87l13-2m34 0l15 2" stroke="${hair}" stroke-width="4" stroke-linecap="round"/><g fill="#241830"><ellipse cx="77" cy="98" rx="3.5" ry="5"/><ellipse cx="120" cy="98" rx="3.5" ry="5"/></g><path d="M100 99l-5 12h7" fill="none" stroke="#71312c" opacity=".5" stroke-width="3"/><path d="M86 120Q100 126 113 119Q100 141 86 120" fill="#fff"/>${glasses}</g>`,
  )
})
svg(
  'signal',
  '<path d="M124 24Q180 100 124 176" fill="none" stroke="#448bfe" stroke-width="13" stroke-linecap="round"/>',
)
