import { useEffect, useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import MovieCard from '../components/MovieCard'
import PageHeader from '../components/ui/PageHeader'
import { MovieCardSkeleton } from '../components/ui/Skeleton'
import { movieApi } from '../services/api.js'

export default function MoviesPage({
  kind = 'movie',
  title = 'Movies',
  subtitle = 'Browse the CineAtlas catalog with live ratings, platform context, and discovery momentum.',
}) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    movieApi.catalog({ limit: 40, kind })
      .then((data) => {
        if (!cancelled) setItems(data.items || [])
      })
      .catch(() => {
        if (!cancelled) setItems([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [kind])

  return (
    <DashboardLayout>
      <PageHeader eyebrow="Catalog" title={title} description={subtitle} />
      <div className="poster-grid">
        {(loading ? Array.from({ length: 8 }) : items).map((movie, index) => (
          loading ? <MovieCardSkeleton key={index} /> : <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </DashboardLayout>
  )
}
