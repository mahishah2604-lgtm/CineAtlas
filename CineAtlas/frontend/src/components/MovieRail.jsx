import MovieCard from './MovieCard'
import SectionHeader from './ui/SectionHeader'

export default function MovieRail({
  title,
  movies,
  showTrend = false,
  eyebrow = '',
  caption = '',
  actionTo = '',
  actionLabel = 'View all',
}) {
  return (
    <section className="space-y-5" aria-labelledby={`${title.replaceAll(' ', '-').toLowerCase()}-title`}>
      <SectionHeader
        title={title}
        eyebrow={eyebrow}
        description={caption}
        actionTo={actionTo}
        actionLabel={actionTo ? actionLabel : ''}
      />
      <div className="poster-rail" tabIndex="0" aria-label={`${title} movies`}>
        {movies.map((movie) => <MovieCard key={movie.id} movie={movie} showTrend={showTrend} />)}
      </div>
    </section>
  )
}
