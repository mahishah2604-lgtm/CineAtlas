import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Command, CornerDownLeft, Flame, History, Search, TrendingUp, X } from 'lucide-react'
import { movieApi } from '../services/api.js'
import { useDebounce } from '../hooks/useDebounce'
import { getRecentSearches, saveRecentSearch } from '../utils/searchStorage.js'
import Modal from './ui/Modal'
import { cn } from '../utils/cn'

function SearchChip({ active = false, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300',
        active
          ? 'border-primary/20 bg-primary/10 text-primary'
          : 'border-white/10 bg-white/[0.04] text-text hover:bg-white/[0.08]',
      )}
    >
      {children}
    </button>
  )
}

export default function CommandSearch() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [autocomplete, setAutocomplete] = useState([])
  const [insights, setInsights] = useState({ trending_searches: [], featured_titles: [] })
  const [recentSearches, setRecentSearches] = useState(() => getRecentSearches())
  const [loading, setLoading] = useState(false)
  const debounced = useDebounce(query, 220)

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen(true)
      }
      if (event.key === 'Escape') setOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!open) return
    setRecentSearches(getRecentSearches())

    let cancelled = false
    movieApi.searchInsights()
      .then((data) => {
        if (!cancelled) setInsights(data)
      })
      .catch(() => {
        if (!cancelled) setInsights({ trending_searches: [], featured_titles: [] })
      })

    return () => {
      cancelled = true
    }
  }, [open])

  useEffect(() => {
    if (!open || !debounced.trim()) {
      setResults([])
      setAutocomplete([])
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    movieApi.search(debounced, { imdb: false })
      .then((data) => {
        if (cancelled) return
        setResults(data.items || [])
        setAutocomplete(data.autocomplete || [])
      })
      .catch(() => {
        if (!cancelled) {
          setResults([])
          setAutocomplete([])
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [debounced, open])

  const showDiscoveryState = useMemo(() => !query.trim(), [query])

  function commitQuery(queryValue) {
    const value = queryValue.trim()
    if (!value) return
    setRecentSearches(saveRecentSearch(value))
    navigate(`/search?q=${encodeURIComponent(value)}`)
    setOpen(false)
  }

  function submit(event) {
    event.preventDefault()
    commitQuery(query)
  }

  function onMovieClick(title) {
    if (title) setRecentSearches(saveRecentSearch(title))
    setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        className="inline-flex h-12 w-full items-center justify-between gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 text-left text-sm text-muted transition-all duration-300 hover:bg-white/[0.08] hover:text-text"
        onClick={() => setOpen(true)}
        aria-label="Open global search"
      >
        <span className="inline-flex items-center gap-3 truncate">
          <Search size={16} className="text-primary" />
          <span className="truncate">Search movies, shows, moods, platforms</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/30 px-2 py-1 text-[11px] uppercase tracking-[0.18em] text-text">
          <Command size={11} />
          K
        </span>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} showClose={false} className="max-w-5xl">
        <div className="border-b border-white/8 px-5 py-4 sm:px-6">
          <form className="flex items-center gap-3" onSubmit={submit}>
            <Search size={18} className="text-primary" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title, director, genre, mood, or streaming platform"
              aria-label="Search CineAtlas"
              className="h-12 flex-1 bg-transparent text-base text-text outline-none placeholder:text-muted"
            />
            {query ? (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted hover:text-text">
                <X size={18} />
              </button>
            ) : (
              <button type="button" onClick={() => setOpen(false)} aria-label="Close search" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted hover:text-text">
                <X size={18} />
              </button>
            )}
          </form>
        </div>

        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="space-y-5">
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-text">
                <History size={16} className="text-primary" />
                <span>Recent searches</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.length ? recentSearches.map((item) => (
                  <SearchChip key={item} onClick={() => commitQuery(item)}>{item}</SearchChip>
                )) : <p className="text-sm leading-6 text-muted">Your recent searches will appear here.</p>}
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-text">
                <Flame size={16} className="text-primary" />
                <span>Trending searches</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {insights.trending_searches?.map((item) => (
                  <SearchChip key={item} active onClick={() => commitQuery(item)}>{item}</SearchChip>
                ))}
              </div>
            </section>

            {autocomplete.length ? (
              <section className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-text">
                  <CornerDownLeft size={16} className="text-primary" />
                  <span>Autocomplete</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {autocomplete.map((item) => (
                    <SearchChip key={`${item.id}-${item.title}`} onClick={() => commitQuery(item.title)}>{item.title}</SearchChip>
                  ))}
                </div>
              </section>
            ) : null}
          </aside>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-text">
              <TrendingUp size={16} className="text-primary" />
              <span>{showDiscoveryState ? 'Popular tonight' : 'Matching titles'}</span>
            </div>

            <div className="grid gap-3">
              {(showDiscoveryState ? insights.featured_titles : results).map((movie) => (
                <Link
                  key={movie.id}
                  to={`/movies/${movie.id}`}
                  onClick={() => onMovieClick(query || movie.title)}
                  className="group flex items-center gap-4 rounded-[1.75rem] border border-white/8 bg-white/[0.04] p-3 transition-all duration-300 hover:bg-white/[0.08]"
                >
                  <img src={movie.poster} alt="" loading="lazy" className="h-20 w-14 rounded-2xl object-cover shadow-soft" />
                  <div className="min-w-0 space-y-1">
                    <strong className="block truncate font-display text-lg tracking-[-0.03em] transition-colors duration-300 group-hover:text-primary">{movie.title}</strong>
                    <small className="block truncate text-sm text-muted">
                      {movie.kind === 'series' ? 'TV Show' : 'Movie'} · {movie.year}
                      {'availability' in movie && movie.availability?.length ? ` · ${movie.availability.slice(0, 2).join(' / ')}` : ''}
                    </small>
                  </div>
                </Link>
              ))}

              {!loading && !showDiscoveryState && !results.length ? (
                <div className="rounded-[1.75rem] border border-dashed border-white/10 bg-white/[0.03] p-6 text-sm leading-7 text-muted">
                  No matches yet. Try a mood like “Mind-Bending”, a platform like “Netflix”, or a filmmaker.
                </div>
              ) : null}

              {loading ? (
                <div className="rounded-[1.75rem] border border-white/8 bg-white/[0.03] p-6 text-sm leading-7 text-muted">
                  Searching the catalog…
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </Modal>
    </>
  )
}
