import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout'
import MovieCard from '../components/MovieCard'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import { MovieCardSkeleton } from '../components/ui/Skeleton'
import { movieApi } from '../services/api.js'
import { getRecentSearches, saveRecentSearch } from '../utils/searchStorage.js'

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const [results, setResults] = useState([])
  const [autocomplete, setAutocomplete] = useState([])
  const [insights, setInsights] = useState({ trending_searches: [] })
  const [draft, setDraft] = useState(query)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setDraft(query)
  }, [query])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    movieApi.search(query)
      .then((data) => {
        if (cancelled) return
        setResults(data.items || [])
        setAutocomplete(data.autocomplete || [])
        if (query.trim()) saveRecentSearch(query)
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

    movieApi.searchInsights()
      .then((data) => {
        if (!cancelled) setInsights(data)
      })
      .catch(() => {
        if (!cancelled) setInsights({ trending_searches: [] })
      })

    return () => {
      cancelled = true
    }
  }, [query])

  function onSubmit(event) {
    event.preventDefault()
    setParams(draft.trim() ? { q: draft.trim() } : {})
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Global Search"
        title={query ? `Results for “${query}”` : 'Search the live CineAtlas catalog'}
        description="Search by title, cast, director, mood, genre, or streaming platform and jump straight into what matches."
      />

      <div className="glass-panel space-y-5 p-5 sm:p-6">
        <form className="flex flex-col gap-3 sm:flex-row" onSubmit={onSubmit}>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Try: Mind-Bending sci-fi, Netflix thrillers, Christopher Nolan"
            aria-label="Search the catalog"
            className="h-14 flex-1 rounded-full border border-white/10 bg-white/[0.04] px-5 text-base text-text outline-none placeholder:text-muted"
          />
          <Button type="submit">Search</Button>
        </form>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            {autocomplete.map((item) => (
              <button key={item.id} type="button" className="pill" onClick={() => setParams({ q: item.title })}>{item.title}</button>
            ))}
            {!autocomplete.length && !query && insights.trending_searches?.map((item) => (
              <button key={item} type="button" className="pill pill-active" onClick={() => setParams({ q: item })}>{item}</button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-3">
              {getRecentSearches().map((item) => (
                <button key={item} type="button" className="pill" onClick={() => setParams({ q: item })}>{item}</button>
              ))}
            </div>
            <Link to="/" className="text-sm font-medium text-primary transition-colors duration-300 hover:text-accent">Back to Discover</Link>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="poster-grid">
          {Array.from({ length: 8 }, (_, index) => <MovieCardSkeleton key={index} />)}
        </div>
      ) : results.length ? (
        <div className="poster-grid">
          {results.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
        </div>
      ) : (
        <EmptyState
          title="No matching titles yet"
          description="Try a broader theme, a streaming platform, or a filmmaker name to widen the search."
          actionLabel="Return to Discover"
          actionTo="/"
        />
      )}
    </DashboardLayout>
  )
}
