import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bookmark, Play, Star } from 'lucide-react'
import MoviePoster from './MoviePoster'
import { useAuth } from '../context/AuthContext.jsx'

export default function MovieCard({ movie, showTrend = false }) {
  const { token, saveMovie } = useAuth()
  const typeLabel = movie.kind === 'series' ? 'TV Show' : 'Movie'

  const handleSave = async () => {
    if (!token) return
    try {
      await saveMovie(movie.id, 'watchlist')
    } catch {
      // Keep this interaction lightweight in cards.
    }
  }

  return (
    <motion.article
      className="group relative overflow-hidden rounded-4xl border border-white/8 bg-card/95 shadow-soft"
      transition={{ duration: 0.22, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
    >
      <Link to={`/movies/${movie.id}`} className="block p-3">
        <div className="relative overflow-hidden rounded-[1.75rem]">
          <MoviePoster src={movie.poster} alt={`${movie.title} poster`} />
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2 opacity-0 transition duration-300 group-hover:opacity-100">
            <span className="pill !bg-black/55 !px-3 !py-1.5 !text-[10px] !text-white">
              <Star size={12} className="fill-current" />
              {movie.rating}
            </span>
            {showTrend ? <span className="pill !bg-black/55 !px-3 !py-1.5 !text-[10px] !text-white">{movie.popularity}% trend</span> : null}
          </div>
        </div>
      </Link>

      <div className="space-y-4 px-5 pb-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/80">{typeLabel}</span>
            <span className="text-sm text-muted">{movie.year}</span>
          </div>
          <Link to={`/movies/${movie.id}`} className="block">
            <h3 className="font-display text-xl tracking-[-0.03em] text-text transition-colors duration-300 group-hover:text-primary">{movie.title}</h3>
          </Link>
          <p className="line-clamp-2 text-sm leading-6 text-muted">{(movie.genres || []).slice(0, 3).join(' • ')}</p>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-text">
            <Star size={14} className="fill-primary text-primary" />
            <span>IMDb {movie.rating}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`Add ${movie.title} to watchlist`}
              onClick={handleSave}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted transition-all duration-300 hover:border-primary/30 hover:text-primary"
            >
              <Bookmark size={16} />
            </button>
            <Link
              to={`/movies/${movie.id}`}
              aria-label={`Quick view ${movie.title}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-black transition-all duration-300 hover:bg-primary/90"
            >
              <Play size={16} className="fill-current" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
