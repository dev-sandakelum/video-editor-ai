import { layer } from '../system/model.js'

const labels = {
  facebook: 'Facebook',
  youtube: 'YouTube',
  instagram: 'Instagram',
  x: 'X',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
  discord: 'Discord',
  whatsapp: 'WhatsApp',
  telegram: 'Telegram',
  snapchat: 'Snapchat',
  pinterest: 'Pinterest',
  reddit: 'Reddit',
  spotify: 'Spotify',
  messenger: 'Messenger',
  gmail: 'Gmail',
  google: 'Google',
  'google-maps': 'Google Maps',
  'google-drive': 'Google Drive',
  'google-photos': 'Google Photos',
  'google-play': 'Google Play',
  chrome: 'Chrome',
  netflix: 'Netflix',
  'prime-video': 'Prime Video',
  'disney-plus': 'Disney+',
  'hbo-max': 'HBO Max',
  hulu: 'Hulu',
  'apple-tv': 'Apple TV',
  twitch: 'Twitch',
  teams: 'Microsoft Teams',
  skype: 'Skype',
  zoom: 'Zoom',
  facetime: 'FaceTime',
  signal: 'Signal',
  viber: 'Viber',
  line: 'LINE',
  wechat: 'WeChat',
  weibo: 'Weibo',
  bilibili: 'Bilibili',
  'tiktok-alt': 'TikTok (alternate)',
  kwai: 'Kwai',
  quora: 'Quora',
  tumblr: 'Tumblr',
  medium: 'Medium',
  soundcloud: 'SoundCloud',
  vimeo: 'Vimeo',
  behance: 'Behance',
  dribbble: 'Dribbble',
  patreon: 'Patreon',
  minecraft: 'Minecraft',
}
export const socialIcons = Object.fromEntries(
  Object.entries(labels).map(([id, name]) => [
    id,
    { name, src: 'assets/visuals/social-' + id + '.png' },
  ]),
)
export const socialIdBySource = new Map(
  Object.entries(socialIcons).map(([id, { src }]) => [src, id]),
)

export function socialIcon(id, start = 0, options = {}) {
  if (!Object.hasOwn(socialIcons, id)) throw Error('Unknown social icon: ' + id)
  const { name, src } = socialIcons[id]
  return layer('Image', start, {
    width: 160,
    height: 160,
    radius: 0,
    text: name,
    ...options,
    src,
  })
}
