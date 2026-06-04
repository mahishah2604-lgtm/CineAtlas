import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookmarkPlus, Play, Sparkles, TrendingUp } from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import MoviePoster from '../components/MoviePoster'
import MovieRail from '../components/MovieRail'
import StatsBadge from '../components/StatsBadge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import { HeroSkeleton, MovieCardSkeleton } from '../components/ui/Skeleton'
import { useAuth } from '../context/AuthContext.jsx'
import { movieApi } from '../services/api.js'
import { getRecentSearches } from '../utils/searchStorage.js'

const railConfig = [
  { key: 'trending_now', eyebrow: 'Live pulse', title: 'Trending Now', caption: 'High-velocity titles climbing on rating, popularity, and audience energy.' },
  { key: 'popular_movies', eyebrow: 'Crowd favorites', title: 'Popular Movies', caption: 'Massive audience pull without losing quality.' },
  { key: 'top_rated', eyebrow: 'Consensus picks', title: 'Top Rated', caption: 'The strongest performers in the catalog by score and longevity.' },
  { key: 'new_releases', eyebrow: 'Fresh arrivals', title: 'New Releases', caption: 'Recent standouts with enough heat to matter tonight.' },
  { key: 'hidden_gems', eyebrow: 'Deep cuts', title: 'Hidden Gems', caption: 'Excellent titles with lower mainstream reach and high payoff.' },
  { key: 'recommended_for_you', eyebrow: 'Taste memory', title: 'Recommended For You', caption: 'Personalized from your CineAtlas search history.' },
]

const providerMeta = {
  Netflix: { eyebrow: 'Netflix edit', description: 'Stream-ready picks with velocity, genre range, and binge appeal.' },
  'Prime Video': { eyebrow: 'Prime Video edit', description: 'Prestige, classics, and adventurous catalog picks in one lane.' },
  'Disney+': { eyebrow: 'Disney+ edit', description: 'Comfort rewatches, crowd-pleasers, and cinematic spectacle.' },
  'Apple TV': { eyebrow: 'Apple TV edit', description: 'Elegant sci-fi, prestige filmmaking, and sleek modern favorites.' },
}

export default function HomePage() {
  const { token, saveMovie } = useAuth()
  const [discover, setDiscover] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeMood, setActiveMood] = useState('Mind-Bending')
  const [activeProvider, setActiveProvider] = useState('Netflix')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    movieApi.discover({ limit: 10, recent: getRecentSearches().join(',') })
      .then((data) => {
        if (cancelled) return
        setDiscover(data)
        setActiveMood(data.moods?.[0]?.label || 'Mind-Bending')
        setActiveProvider(data.streaming?.[0]?.provider || 'Netflix')
        setError('')
      })
      .catch(() => {
        if (!cancelled) setError('Discover could not load right now.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const featured = discover?.featured
  const activeMoodRow = useMemo(
    () => discover?.moods?.find((entry) => entry.label === activeMood) || discover?.moods?.[0],
    [activeMood, discover],
  )
  const activeProviderRow = useMemo(
    () => discover?.streaming?.find((entry) => entry.provider === activeProvider) || discover?.streaming?.[0],
    [activeProvider, discover],
  )

  const handleSaveFeatured = async () => {
    if (!token || !featured) return
    try {
      await saveMovie(featured.id, 'watchlist')
    } catch {
      // Keep the hero action lightweight.
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <PageHeader
          eyebrow="Discover"
          title="Loading tonight’s best picks"
          description="CineAtlas is building the featured spotlight, mood rails, and platform-aware discovery feed."
        />
        <HeroSkeleton />
        <div className="poster-grid">
          {Array.from({ length: 4 }, (_, index) => <MovieCardSkeleton key={index} />)}
        </div>
      </DashboardLayout>
    )
  }

  if (error || !featured) {
    return (
      <DashboardLayout>
        <PageHeader eyebrow="Discover" title="Discover is temporarily unavailable" description={error || 'We could not build the discovery feed from the catalog right now.'} />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <motion.section
        className="glass-panel relative overflow-hidden p-6 sm:p-8 lg:p-10"
        style={{
          backgroundImage: `linear-gradient(120deg, rgba(10,10,10,0.92), rgba(10,10,10,0.74) 45%, rgba(10,10,10,0.28)), url(${featured.backdrop})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_360px] lg:items-end">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="section-kicker">Featured movie</p>
              <h1 className="display-title max-w-4xl text-balance">{featured.title}</h1>
              <p className="body-copy max-w-2xl">{featured.overview}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <StatsBadge label="IMDb" value={featured.rating} tone="primary" />
              <StatsBadge label="Runtime" value={`${featured.runtime}m`} />
              <StatsBadge label="Year" value={featured.year} />
              <StatsBadge label="Streaming" value={(featured.availability || []).slice(0, 2).join(' / ')} />
            </div>

            <div className="flex flex-wrap gap-3">
              {(featured.genres || []).map((genre) => (
                <span key={genre} className="pill">{genre}</span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              {featured.trailer ? <Button href={featured.trailer} target="_blank" rel="noreferrer" icon={Play}>Watch Trailer</Button> : null}
              <Button variant="secondary" icon={BookmarkPlus} onClick={handleSaveFeatured}>Add Watchlist</Button>
              <Button to={`/movies/${featured.id}`} variant="ghost">Open Details</Button>
            </div>
          </div>

          <div className="space-y-4">
            <MoviePoster src={featured.poster} alt={`${featured.title} poster`} className="shadow-float" />
            <Card hover={false} className="bg-black/45 backdrop-blur-2xl">
              <div className="space-y-4">
                <div>
                  <p className="section-kicker">Why it’s featured</p>
                  <h2 className="section-title text-xl">High rating, heavy search gravity, and standout momentum across the catalog.</h2>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-[0.18em] text-muted">Popularity</span>
                    <strong className="block font-display text-2xl">{featured.popularity}</strong>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-[0.18em] text-muted">Votes</span>
                    <strong className="block font-display text-2xl">{Intl.NumberFormat('en-US', { notation: 'compact' }).format(featured.vote_count || 0)}</strong>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-[0.18em] text-muted">Top mood</span>
                    <strong className="block font-display text-2xl">{Object.entries(featured.mood_score || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Atmospheric'}</strong>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </motion.section>

      <Card hover={false} className="space-y-4">
        <div className="space-y-3">
          <p className="section-kicker">Search momentum</p>
          <h2 className="section-title">Trending searches around CineAtlas</h2>
          <p className="body-copy">Editorial prompts tuned to the live catalog so you can jump from vibe to title instantly.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {(discover.trending_searches || []).map((item) => (
            <Link key={item} to={`/search?q=${encodeURIComponent(item)}`} className="pill pill-active">
              <TrendingUp size={14} />
              {item}
            </Link>
          ))}
        </div>
      </Card>

      {railConfig.map(({ key, eyebrow, title, caption }) => (
        <MovieRail
          key={key}
          title={title}
          eyebrow={eyebrow}
          caption={caption}
          movies={discover.rails?.[key] || []}
          actionTo={key === 'recommended_for_you' ? '/search?q=Recommended%20For%20You' : '/movies'}
        />
      ))}

      <section className="space-y-5">
        <PageHeader
          eyebrow="Mood discovery"
          title="Find something that feels right tonight"
          description="Each mood rail is built from live mood scoring across the catalog instead of static genre buckets."
        />
        <div className="flex flex-wrap gap-3">
          {discover.moods?.map((entry) => (
            <button
              key={entry.label}
              type="button"
              className={`pill ${entry.label === activeMood ? 'pill-active' : ''}`}
              onClick={() => setActiveMood(entry.label)}
            >
              <Sparkles size={14} />
              {entry.label}
            </button>
          ))}
        </div>
        <MovieRail
          title={activeMoodRow?.label || 'Mood Picks'}
          caption="Curated by atmosphere, emotional charge, and thematic overlap."
          movies={activeMoodRow?.items || []}
        />
      </section>

      <section className="space-y-5">
        <PageHeader
          eyebrow="Streaming availability"
          title="Go straight from discovery to platform"
          description="Filter the live catalog by where you can actually watch it tonight."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {discover.streaming?.map((entry) => (
            <button
              type="button"
              key={entry.provider}
              className={`card-panel p-5 text-left transition-all duration-300 ${entry.provider === activeProvider ? 'border-primary/30 bg-primary/10 shadow-glow' : 'hover:-translate-y-1'}`}
              onClick={() => setActiveProvider(entry.provider)}
            >
              <p className="section-kicker">{providerMeta[entry.provider]?.eyebrow || 'Provider edit'}</p>
              <strong className="mt-2 block font-display text-2xl">{entry.provider}</strong>
              <span className="mt-3 block text-sm leading-6 text-muted">{providerMeta[entry.provider]?.description || 'Browse live catalog availability.'}</span>
            </button>
          ))}
        </div>
        <MovieRail
          title={activeProviderRow?.provider || 'Streaming Picks'}
          caption="Availability-aware recommendations across major platforms."
          movies={activeProviderRow?.items || []}
        />
      </section>
    </DashboardLayout>
  )
}
