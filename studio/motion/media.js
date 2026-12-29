import { staticFile } from 'remotion'
export function mediaUrl(file) {
  const src = staticFile(file)
  return typeof window !== 'undefined' && window.novaScope
    ? src + '?scope=' + encodeURIComponent(window.novaScope)
    : src
}
