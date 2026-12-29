import { blank, layer } from '../../studio/system/api.js'
const root = 'projects/ektazept/assets/'
const img = (name, y, width, height) =>
  layer('Image', 0, {
    src: root + name + '.png',
    text: name,
    fit: 'Cover',
    y,
    width,
    height,
    radius: 0,
  })
export default {
  ...blank,
  assetScope: 'ektazept',
  seconds: 4,
  dots: false,
  bg: '#fff',
  layers: [
    img('florist', 737, 1080, 1474),
    layer('Box', 0, {
      y: 1465,
      width: 1080,
      height: 18,
      radius: 0,
      fill: '#154af6',
      shadow: false,
    }),
    img('ektazept', 1644, 846, 176),
    layer('Text', 0, {
      text: 'Simple by design.',
      width: 980,
      y: 1796,
      size: 58,
      weight: 700,
      color: '#102249',
    }),
  ],
}
