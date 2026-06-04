import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Play, Plus, Sparkles, Star } from 'lucide-react'
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts'
import MovieDetailLayout from '../layouts/MovieDetailLayout'
import MoviePoster from '../components/MoviePoster'
import MovieRail from '../components/MovieRail'
import StatsBadge from '../components/StatsBadge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import { HeroSkeleton } from '../components/ui/Skeleton'
import { chartTheme, colors } from '../design/tokens'
import { useAuth } from '../context/AuthContext.jsx'
import { movieApi } from '../services/api.js'

export default function MovieDetailPage() {
  const { id } = useParams()
  const { token, saveMovie } = useAuth()
 const [movie, setMovie] = useState(null)
const [saved, setSaved] = useState(false)
const [userRating, setUserRating] = useState('')

  useEffect(() => {
    let cancelled = false
    movieApi.details(id)
      .then((data) => {
        if (!cancelled) setMovie(data)
      })
      .catch(() => {
        if (!cancelled) setMovie(null)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const moodData = useMemo(
    () => Object.entries(movie?.mood_score || {}).map(([mood, value]) => ({ mood, value })),
    [movie],
  )
const handleRating = async (value) => {
  if (!token || !movie) return

  try {
    await movieApi.rate(movie.id, Number(value))
    setUserRating(value)
  } catch (error) {
    console.error(error)
  }
}
 const handleSave = async () => {
  if (!token || !movie) return

  try {
    await saveMovie(movie.id, 'watchlist')
    setSaved(true)
  } catch (error) {
    console.error(error)
  }
}

  if (!movie) {
    return (
      <MovieDetailLayout>
        <div className="page-shell page-stack">
          <PageHeader eyebrow="Title Details" title="Loading title details" description="CineAtlas is pulling the latest metadata for this title." />
          <HeroSkeleton />
        </div>
      </MovieDetailLayout>
    )
  }

  return (
    <MovieDetailLayout>
      <section
        className="relative overflow-hidden border-b border-white/8 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(120deg, rgba(10,10,10,0.95), rgba(10,10,10,0.82) 45%, rgba(10,10,10,0.32)), url(${movie.backdrop || movie.poster})`,
        }}
      >
        <div className="page-shell py-10 sm:py-12 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-end">
            <MoviePoster src={movie.poster} alt={`${movie.title} poster`} className="shadow-float" />
            <div className="space-y-6">
              <div className="space-y-3">
                <p className="section-kicker">{movie.kind === 'series' ? 'TV show page' : 'Movie page'}</p>
                <h1 className="display-title text-balance">{movie.title}</h1>
                <p className="body-copy">{movie.overview}</p>
              </div>

              <div className="flex flex-wrap gap-3">
                <StatsBadge label="IMDb" value={movie.rating} tone="primary" />
                <StatsBadge label="Meta" value={movie.metascore} />
                <StatsBadge label="Runtime" value={`${movie.runtime}m`} />
                {movie.revenue ? <StatsBadge label="Revenue" value={`$${movie.revenue}M`} /> : null}
              </div>

              <div className="flex flex-wrap gap-3">
                {(movie.genres || []).map((genre) => <span key={genre} className="pill">{genre}</span>)}
              </div>

              <div className="space-y-3">
  <p className="section-kicker">Cast</p>

  <div className="flex flex-wrap gap-2">
    {(movie.cast || []).map((actor) => (
      <button
        key={actor}
        type="button"
        className="pill"
        onClick={() =>
          window.open(
            `/search?q=${encodeURIComponent(actor)}`,
            '_self'
          )
        }
      >
        {actor}
      </button>
    ))}
  </div>
</div>
<div className="flex items-center gap-3 flex-wrap">
  <span className="text-sm text-muted">
    Your Rating
  </span>

  <select
    value={userRating}
    onChange={(e) => handleRating(e.target.value)}
    className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-text outline-none"
  >
    <option value="">Rate</option>

    {Array.from({ length: 10 }, (_, i) => (
      <option key={i + 1} value={i + 1}>
        {i + 1}/10
      </option>
    ))}
  </select>

  {userRating ? (
    <span className="pill pill-active">
      Your Score: {userRating}/10
    </span>
  ) : null}
</div>
              <div className="flex flex-wrap gap-3">
                {movie.trailer ? <Button href={movie.trailer} target="_blank" rel="noreferrer" icon={Play}>Watch Trailer</Button> : null}
               <Button
  variant={saved ? 'primary' : 'secondary'}
  icon={Plus}
  onClick={handleSave}
>
  {saved ? 'Added ✓' : 'Add To Watchlist'}
</Button>
               <Button
  variant="ghost"
  icon={Sparkles}
  onClick={() =>
    document
      .getElementById('cineatlas-ai-analysis')
      ?.scrollIntoView({ behavior: 'smooth' })
  }
>
  AI Analysis
</Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="page-shell page-stack">
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <Card hover={false} className="p-5 sm:p-6">
            <div className="space-y-4">
              <p className="section-kicker">Mood radar</p>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={moodData}>
                  <PolarGrid stroke={chartTheme.gridStroke} />
                  <PolarAngleAxis dataKey="mood" tick={chartTheme.axisTick} />
                  <Tooltip contentStyle={chartTheme.tooltipStyle} />
                  <Radar dataKey="value" stroke={colors.primary} fill={colors.primary} fillOpacity={0.18} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="grid gap-5">
            <Card hover={false} className="space-y-4">
              <p className="section-kicker">Where to watch</p>
              <div className="flex flex-wrap gap-3">
                {(movie.availability || []).map((provider) => (
                  <span key={provider} className="pill pill-active">{provider}</span>
                ))}
              </div>
            </Card>

            <Card hover={false} className="space-y-4">
              <p className="section-kicker">Reviews</p>
              <div className="space-y-4">
                {(movie.reviews || []).map((review) => (
                  <div key={`${review.user_name}-${review.content.slice(0, 12)}`} className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4">
                    <strong className="inline-flex items-center gap-2 text-primary"><Star size={14} className="fill-current" /> {review.rating}</strong>
                    <p className="mt-2 text-sm leading-6 text-text">{review.content}</p>
                    <span className="mt-3 block text-sm text-muted">{review.user_name}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

      <Card
  id="cineatlas-ai-analysis"
  hover={false}
  className="space-y-4"
>
  <p className="section-kicker">AI Analysis</p>

  <p className="body-copy">
    {movie.title} performs strongly because of its audience reception,
    critic ratings, genre appeal, and long-term popularity across the
    CineAtlas catalog.
  </p>

  <div className="grid gap-3 md:grid-cols-3">
    <div className="pill pill-active">
      Audience Appeal: High
    </div>

    <div className="pill pill-active">
      Rewatch Value: High
    </div>

    <div className="pill pill-active">
      Cultural Impact: Strong
    </div>
  </div>
</Card>

<MovieRail
  title="Similar Titles"
  caption="Close genre, mood, and creative overlap from the live catalog."
  movies={movie.related || []}
/>
      </div>
    </MovieDetailLayout>
  )
}
