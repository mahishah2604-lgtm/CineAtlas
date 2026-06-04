import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ComparisonTable from '../components/ComparisonTable'
import DashboardLayout from '../layouts/DashboardLayout'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import { MovieCardSkeleton } from '../components/ui/Skeleton'
import { movieApi } from '../services/api.js'

function SearchColumn({ label, onPick, results, value, onChange }) {
  return (
    <Card hover={false} className="space-y-4">
      <p className="section-kicker">{label}</p>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search for a title"
        className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
      />
      <div className="space-y-2">
        {results.slice(0, 6).map((movie) => (
          <button
            key={movie.id}
            type="button"
            onClick={() => onPick(movie)}
            className="flex w-full items-center justify-between rounded-[1.5rem] border border-white/8 bg-white/[0.03] px-4 py-3 text-left transition-colors duration-300 hover:bg-white/[0.08]"
          >
            <div>
              <p className="font-medium text-text">{movie.title}</p>
              <p className="text-sm text-muted">{movie.year} • {(movie.genres || []).slice(0, 2).join(' • ')}</p>
            </div>
            <span className="pill">{movie.rating}</span>
          </button>
        ))}
      </div>
    </Card>
  )
}

export default function ComparePage() {
  const [params, setParams] = useSearchParams()
  const [leftQuery, setLeftQuery] = useState('')
  const [rightQuery, setRightQuery] = useState('')
  const [leftResults, setLeftResults] = useState([])
  const [rightResults, setRightResults] = useState([])
  const [compareData, setCompareData] = useState(null)
  const [loading, setLoading] = useState(false)

  const leftId = params.get('left') || ''
  const rightId = params.get('right') || ''

  useEffect(() => {
    let cancelled = false
    if (!leftId || !rightId) {
      setCompareData(null)
      return undefined
    }
    setLoading(true)
    movieApi.compare([leftId, rightId])
      .then((data) => {
        if (!cancelled) setCompareData(data.items || [])
      })
      .catch(() => {
        if (!cancelled) setCompareData([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [leftId, rightId])

  useEffect(() => {
    let cancelled = false
    if (!leftQuery.trim()) {
      setLeftResults([])
      return undefined
    }
    const timer = window.setTimeout(() => {
      movieApi.search(leftQuery).then((data) => {
        if (!cancelled) setLeftResults(data.items || [])
      }).catch(() => {
        if (!cancelled) setLeftResults([])
      })
    }, 180)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [leftQuery])

  useEffect(() => {
    let cancelled = false
    if (!rightQuery.trim()) {
      setRightResults([])
      return undefined
    }
    const timer = window.setTimeout(() => {
      movieApi.search(rightQuery).then((data) => {
        if (!cancelled) setRightResults(data.items || [])
      }).catch(() => {
        if (!cancelled) setRightResults([])
      })
    }, 180)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [rightQuery])

  const [leftMovie, rightMovie] = compareData || []
  const ready = useMemo(() => Boolean(leftMovie && rightMovie), [leftMovie, rightMovie])

  const pickMovie = (side, movie) => {
    const next = new URLSearchParams(params)
    next.set(side, movie.id)
    setParams(next)
    if (side === 'left') setLeftQuery(movie.title)
    if (side === 'right') setRightQuery(movie.title)
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Compare"
        title="Compare real movies side by side"
        description="Search the live catalog, pick two titles, and compare ratings, popularity, runtime, revenue, and more."
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <SearchColumn label="Left title" value={leftQuery} onChange={setLeftQuery} results={leftResults} onPick={(movie) => pickMovie('left', movie)} />
        <SearchColumn label="Right title" value={rightQuery} onChange={setRightQuery} results={rightResults} onPick={(movie) => pickMovie('right', movie)} />
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          <MovieCardSkeleton />
          <MovieCardSkeleton />
        </div>
      ) : ready ? (
        <ComparisonTable left={leftMovie} right={rightMovie} />
      ) : (
        <EmptyState
          title="Choose two titles to compare"
          description="Search and select a movie or show on each side. The comparison updates from live catalog data."
        />
      )}
    </DashboardLayout>
  )
}
