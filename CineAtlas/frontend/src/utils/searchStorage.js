const RECENT_SEARCHES_KEY = 'cineatlas_recent_searches'

export function getRecentSearches() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY)
    const value = raw ? JSON.parse(raw) : []
    return Array.isArray(value) ? value.filter(Boolean).slice(0, 8) : []
  } catch {
    return []
  }
}

export function saveRecentSearch(query) {
  const value = query.trim()
  if (!value || typeof window === 'undefined') return getRecentSearches()
  const next = [value, ...getRecentSearches().filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(0, 8)
  window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next))
  return next
}

export function clearRecentSearches() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(RECENT_SEARCHES_KEY)
}
