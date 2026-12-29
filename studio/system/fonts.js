export const fonts = {
  'Abhaya Libre': {
    file: 'AbhayaLibre-Bold.ttf',
    license: 'AbhayaLibre.txt',
    weight: '700',
  },
  'Abril Fatface': {
    file: 'AbrilFatface-Regular.ttf',
    license: 'AbrilFatface.txt',
    weight: '400',
  },
  'Alfa Slab One': {
    file: 'AlfaSlabOne-Regular.ttf',
    license: 'AlfaSlabOne.txt',
    weight: '400',
  },
  Anton: {
    file: 'Anton-Regular.ttf',
    license: 'Anton.txt',
    weight: '400',
  },
  'Archivo Black': {
    file: 'ArchivoBlack-Regular.ttf',
    license: 'ArchivoBlack.txt',
    weight: '400',
  },
  Bangers: {
    file: 'Bangers-Regular.ttf',
    license: 'Bangers.txt',
    weight: '400',
  },
  'Bebas Neue': {
    file: 'BebasNeue-Regular.ttf',
    license: 'BebasNeue.txt',
    weight: '400',
  },
  'Black Ops One': {
    file: 'BlackOpsOne-Regular.ttf',
    license: 'BlackOpsOne.txt',
    weight: '400',
  },
  'Bowlby One': {
    file: 'BowlbyOne-Regular.ttf',
    license: 'BowlbyOne.txt',
    weight: '400',
  },
  Chewy: {
    file: 'Chewy-Regular.ttf',
    license: 'Chewy.txt',
    weight: '400',
  },
  'Gemunu Libre': {
    file: 'GemunuLibre-Bold.ttf',
    license: 'GemunuLibre.txt',
    weight: '700',
  },
  'Great Vibes': {
    file: 'GreatVibes-Regular.ttf',
    license: 'GreatVibes.txt',
    weight: '400',
  },
  Inter: {
    file: 'Inter.ttf',
    license: 'Inter.txt',
    weight: '100 900',
  },
  Kalam: {
    file: 'Kalam-Bold.ttf',
    license: 'Kalam.txt',
    weight: '700',
  },
  Kanit: {
    file: 'Kanit-Bold.ttf',
    license: 'Kanit.txt',
    weight: '700',
  },
  'Lilita One': {
    file: 'LilitaOne-Regular.ttf',
    license: 'LilitaOne.txt',
    weight: '400',
  },
  Lobster: {
    file: 'Lobster-Regular.ttf',
    license: 'Lobster.txt',
    weight: '400',
  },
  'Luckiest Guy': {
    file: 'LuckiestGuy-Regular.ttf',
    license: 'LuckiestGuy.txt',
    weight: '400',
  },
  Maname: {
    file: 'Maname-Regular.ttf',
    license: 'Maname.txt',
    weight: '400',
  },
  Monoton: {
    file: 'Monoton-Regular.ttf',
    license: 'Monoton.txt',
    weight: '400',
  },
  Montserrat: {
    file: 'Montserrat.ttf',
    license: 'Montserrat.txt',
    weight: '100 900',
  },
  'Noto Sans Sinhala': {
    file: 'NotoSansSinhala.ttf',
    license: 'NotoSansSinhala.txt',
    weight: '100 900',
  },
  'Noto Serif Sinhala': {
    file: 'NotoSerifSinhala.ttf',
    license: 'NotoSerifSinhala.txt',
    weight: '100 900',
  },
  Oswald: {
    file: 'Oswald.ttf',
    license: 'Oswald.txt',
    weight: '100 900',
  },
  Pacifico: {
    file: 'Pacifico-Regular.ttf',
    license: 'Pacifico.txt',
    weight: '400',
  },
  'Paytone One': {
    file: 'PaytoneOne-Regular.ttf',
    license: 'PaytoneOne.txt',
    weight: '400',
  },
  'Permanent Marker': {
    file: 'PermanentMarker-Regular.ttf',
    license: 'PermanentMarker.txt',
    weight: '400',
  },
  'Playfair Display': {
    file: 'PlayfairDisplay.ttf',
    license: 'PlayfairDisplay.txt',
    weight: '100 900',
  },
  Poppins: {
    file: 'Poppins-Bold.ttf',
    license: 'Poppins.txt',
    weight: '700',
  },
  'Press Start 2P': {
    file: 'PressStart2P-Regular.ttf',
    license: 'PressStart2P.txt',
    weight: '400',
  },
  Righteous: {
    file: 'Righteous-Regular.ttf',
    license: 'Righteous.txt',
    weight: '400',
  },
  'Russo One': {
    file: 'RussoOne-Regular.ttf',
    license: 'RussoOne.txt',
    weight: '400',
  },
  Satisfy: {
    file: 'Satisfy-Regular.ttf',
    license: 'Satisfy.txt',
    weight: '400',
  },
  Shrikhand: {
    file: 'Shrikhand-Regular.ttf',
    license: 'Shrikhand.txt',
    weight: '400',
  },
  'Special Elite': {
    file: 'SpecialElite-Regular.ttf',
    license: 'SpecialElite.txt',
    weight: '400',
  },
  Staatliches: {
    file: 'Staatliches-Regular.ttf',
    license: 'Staatliches.txt',
    weight: '400',
  },
  'Stick No Bills': {
    file: 'StickNoBills-Bold.ttf',
    license: 'StickNoBills.txt',
    weight: '700',
  },
  'Titan One': {
    file: 'TitanOne-Regular.ttf',
    license: 'TitanOne.txt',
    weight: '400',
  },
  Yaldevi: {
    file: 'Yaldevi-Bold.ttf',
    license: 'Yaldevi.txt',
    weight: '700',
  },
}
export function usedFonts(project) {
  return [
    ...new Set(
      project.layers
        .filter(
          (l) =>
            ['Text', 'Caption'].includes(l.type) &&
            Object.hasOwn(fonts, l.font),
        )
        .map((l) => l.font),
    ),
  ]
}
