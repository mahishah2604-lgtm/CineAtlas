export const FALLBACK_POSTER = '/fallback-poster.svg'

export const posterCache = new Map()

export function posterOrFallback(url) {
  if (!url || typeof url !== 'string') return FALLBACK_POSTER
  const clean = url.trim()
  if (!clean) return FALLBACK_POSTER
  if (clean.startsWith('/')) return clean
  try {
    const parsed = new URL(clean)
    if (!['http:', 'https:'].includes(parsed.protocol)) return FALLBACK_POSTER
    return clean
  } catch {
    return FALLBACK_POSTER
  }
}
