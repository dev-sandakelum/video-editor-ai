# Social and app icons

Use these 49 standalone PNGs from the supplied sticker sheet. Check this list before sourcing new logos. Each file in assets/visuals/ is a transparent 160 × 160 tile. Use the icon as supplied. Keep its aspect ratio, original colors and transparent corners. For close-ups above 160 pixels, prefer higher resolution artwork supplied for that purpose. These are sticker illustrations and may differ from current brand artwork.

## Editor

In Media → Shared, search for social to show the set or enter an app name. Click to insert a separate Image at the playhead. Use Inspector to adjust size and movement. The two TikTok designs have distinct IDs. Use tiktok unless the smaller alternate mark is wanted. The green pixel face is catalogued as Minecraft by appearance.

## Code

For separate movement use socialIcon(id, startSeconds, options). Each call makes an independent Image with a fresh layer ID, width 160 and radius 0. Use socialIcons[id].src for a dashboard satellite, and use the names in the same order as the sources. For an Apps sequence choose at least five and put the click target third. The pack command includes the referenced tiles. Keep narration on Voice for explainers.

```js
import { blank, socialIcon, socialIcons, dashboard } from '../../studio/system/api.js'

const ids = ['discord', 'youtube', 'instagram', 'spotify', 'tiktok']
const apps = ids.map(id => socialIcons[id])
export default { ...blank, seconds: 8, dots: false, layers: [
  ...ids.map((id,i) => socialIcon(id, i/10, {
    x: 180 + i*180, y: 960, width: 128, effect: 'Pop', duration: 2-i/10
  })),
  dashboard('', {
    mode: 'Apps', start: 2, duration: 6,
    text: apps.map(a => a.name).join('\n'),
    satellites: apps.map(a => a.src)
  })
]}
```

## Source order

| ID | Label | File |
| --- | --- | --- |
| facebook | Facebook | social-facebook.png |
| youtube | YouTube | social-youtube.png |
| instagram | Instagram | social-instagram.png |
| x | X | social-x.png |
| tiktok | TikTok | social-tiktok.png |
| linkedin | LinkedIn | social-linkedin.png |
| discord | Discord | social-discord.png |
| whatsapp | WhatsApp | social-whatsapp.png |
| telegram | Telegram | social-telegram.png |
| snapchat | Snapchat | social-snapchat.png |
| pinterest | Pinterest | social-pinterest.png |
| reddit | Reddit | social-reddit.png |
| spotify | Spotify | social-spotify.png |
| messenger | Messenger | social-messenger.png |
| gmail | Gmail | social-gmail.png |
| google | Google | social-google.png |
| google-maps | Google Maps | social-google-maps.png |
| google-drive | Google Drive | social-google-drive.png |
| google-photos | Google Photos | social-google-photos.png |
| google-play | Google Play | social-google-play.png |
| chrome | Chrome | social-chrome.png |
| netflix | Netflix | social-netflix.png |
| prime-video | Prime Video | social-prime-video.png |
| disney-plus | Disney+ | social-disney-plus.png |
| hbo-max | HBO Max | social-hbo-max.png |
| hulu | Hulu | social-hulu.png |
| apple-tv | Apple TV | social-apple-tv.png |
| twitch | Twitch | social-twitch.png |
| teams | Microsoft Teams | social-teams.png |
| skype | Skype | social-skype.png |
| zoom | Zoom | social-zoom.png |
| facetime | FaceTime | social-facetime.png |
| signal | Signal | social-signal.png |
| viber | Viber | social-viber.png |
| line | LINE | social-line.png |
| wechat | WeChat | social-wechat.png |
| weibo | Weibo | social-weibo.png |
| bilibili | Bilibili | social-bilibili.png |
| tiktok-alt | TikTok (alternate) | social-tiktok-alt.png |
| kwai | Kwai | social-kwai.png |
| quora | Quora | social-quora.png |
| tumblr | Tumblr | social-tumblr.png |
| medium | Medium | social-medium.png |
| soundcloud | SoundCloud | social-soundcloud.png |
| vimeo | Vimeo | social-vimeo.png |
| behance | Behance | social-behance.png |
| dribbble | Dribbble | social-dribbble.png |
| patreon | Patreon | social-patreon.png |
| minecraft | Minecraft | social-minecraft.png |
## Animate five apps

Open Media → Shared → Apps → Animate apps. Choose five different tiles in order. The third receives the pointer press. Click a selected tile to remove it, then choose a replacement. Insert adds a six-second Apps dashboard at the playhead and a click at 3.54 seconds into the shot when linked cues are on. For independent motion insert individual stickers instead.

```js
import {appStrip, blank, sound} from '../../studio/system/api.js'
const strip = appStrip(['gmail','discord','youtube','instagram','spotify'], 0, 6)
export default {...blank,seconds:6,layers:[
  strip, sound('click',strip.start+.59*strip.duration,.16)
]}
```
