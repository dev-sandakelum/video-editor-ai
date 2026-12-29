/** Browser-safe asset references. Legacy filenames stay valid for existing films. */
export function validScope(id) {
  return (
    typeof id === 'string' &&
    /^[a-z0-9][a-z0-9_-]{0,79}$/.test(id) &&
    !/^(con|nul|prn|aux|com\d|lpt\d)$/i.test(id)
  )
}
export function assetKind(ref, scope) {
  if (typeof ref !== 'string') return null
  const parts = ref.split('/'),
    file = parts.pop()
  if (
    !/^[\w-]+\.(?:mp4|mov|webm|png|jpg|jpeg|webp|gif|svg|mp3|wav|ogg|m4a)$/i.test(
      file,
    )
  )
    return null
  if (!parts.length) return 'legacy'
  if (
    parts.length === 3 &&
    parts[0] === 'projects' &&
    validScope(scope) &&
    parts[1] === scope &&
    parts[2] === 'assets'
  )
    return 'private'
  if (parts.length !== 2) return null
  if (parts[0] === 'private' && validScope(scope) && parts[1] === scope)
    return 'private'
  if (parts[0] !== 'assets') return null
  return parts[1] === (isAudio(file) ? 'effects' : 'visuals') ? 'shared' : null
}
export const isAudio = (src) => /\.(?:wav|mp3|ogg|m4a)$/i.test(src)
export function belongsTo(layer, scope) {
  return [layer.src, layer.art, ...(layer.satellites || [])].every(
    (ref) => !ref || assetKind(ref, scope),
  )
}
export function canShare(project, l) {
  const ref = l?.src || l?.art
  if (!ref || assetKind(ref, project.assetScope) !== 'private') return false
  if (
    /^(?:voice|speech)-/i.test(ref.split('/').at(-1)) ||
    project.layers.some(
      (a) =>
        a.src === ref && (a.bus === 'Voice' || a.bus === 'Bed' || a.transcript),
    )
  )
    return false
  if (!isAudio(ref))
    return /\.(png|jpe?g|svg|gif|webp|mov|mp4|webm)$/i.test(ref)
  return (
    ref.split('/').at(-1).startsWith('fx-') &&
    l.type === 'Audio' &&
    l.bus === 'Effects' &&
    project.layers.every(
      (a) =>
        a.src !== ref ||
        (a.type === 'Audio' &&
          a.bus === 'Effects' &&
          !a.transcript &&
          !a.engine),
    )
  )
}
