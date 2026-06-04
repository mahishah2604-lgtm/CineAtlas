import { fallbackMovies } from '../data/fallbackMovies.js'

const fallbackMap = new Map(fallbackMovies.map((movie) => [movie.id, movie]))

const moodRules = {
  'Mind-Bending': ['Sci-Fi', 'Thriller', 'Mystery'],
  'Pulse-Pounding': ['Action', 'Thriller', 'Crime'],
  Heartfelt: ['Drama', 'Romance', 'Adventure'],
  Noir: ['Crime', 'Mystery', 'Drama'],
  Escapist: ['Adventure', 'Fantasy', 'Comedy'],
  'Thoughtful Sci-Fi': ['Sci-Fi', 'Drama', 'Mystery'],
}

export const moodOptions = Object.keys(moodRules)

export function normalizeMovie(movie) {
  if (!movie) return null
  const fallback = fallbackMap.get(movie.id) || {}
  const related = Array.isArray(movie.related)
    ? movie.related
    : Array.isArray(movie.related_movies)
      ? movie.related_movies
      : fallback.related_movies || []

  return {
    ...fallback,
    ...movie,
    poster: movie.poster || fallback.poster,
    backdrop: movie.backdrop || fallback.backdrop || movie.poster || fallback.poster,
    genres: movie.genres?.length ? movie.genres : fallback.genres || [],
    cast: movie.cast?.length ? movie.cast : fallback.cast || [],
    directors: movie.directors?.length ? movie.directors : fallback.directors || [],
    quotes: movie.quotes?.length ? movie.quotes : fallback.quotes || [],
    reviews: movie.reviews?.length ? movie.reviews : fallback.reviews || [],
    related_movies: related,
  }
}

export function normalizeMovies(movies = []) {
  return movies.map(normalizeMovie).filter(Boolean)
}

export function normalizeSections(sections = {}) {
  return {
    trending: normalizeMovies(sections.trending || []),
    top_rated: normalizeMovies(sections.top_rated || []),
    upcoming: normalizeMovies(sections.upcoming || []),
    newest: normalizeMovies(sections.newest || []),
  }
}

export function buildGenreDistribution(movies) {
  const counts = new Map()
  for (const movie of movies) {
    for (const genre of movie.genres || []) {
      counts.set(genre, (counts.get(genre) || 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }))
}

export function buildRatingDistribution(movies) {
  const buckets = [
    { rating: '5-6', min: 5, max: 6, count: 0 },
    { rating: '6-7', min: 6, max: 7, count: 0 },
    { rating: '7-8', min: 7, max: 8, count: 0 },
    { rating: '8-9', min: 8, max: 9, count: 0 },
    { rating: '9-10', min: 9, max: 10, count: 0 },
  ]

  for (const movie of movies) {
    const rating = Number(movie.rating || 0)
    const bucket = buckets.find((entry) => rating >= entry.min && rating < entry.max) || buckets[buckets.length - 1]
    bucket.count += 1
  }

  return buckets.map(({ rating, count }) => ({ rating, count }))
}

export function buildDecadeDistribution(movies) {
  const counts = new Map()
  for (const movie of movies) {
    const year = Number(movie.year || 0)
    if (!year) continue
    const decade = `${Math.floor(year / 10) * 10}s`
    counts.set(decade, (counts.get(decade) || 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, value]) => ({ name, value }))
}

export function buildTopDirectors(movies, limit = 8) {
  const counts = new Map()
  for (const movie of movies) {
    for (const director of movie.directors || []) {
      counts.set(director, (counts.get(director) || 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, value]) => ({ name, value }))
}

export function buildRuntimeDistribution(movies) {
  const under110 = movies.filter((movie) => Number(movie.runtime || 0) < 110).length
  const middle = movies.filter((movie) => Number(movie.runtime || 0) >= 110 && Number(movie.runtime || 0) < 140).length
  const over140 = movies.filter((movie) => Number(movie.runtime || 0) >= 140).length
  return [
    { name: 'Under 110', value: under110 },
    { name: '110-139', value: middle },
    { name: '140+', value: over140 },
  ]
}

export function buildAnalyticsOverview(movies) {
  const normalized = normalizeMovies(movies.length ? movies : fallbackMovies)
  return {
    genres: buildGenreDistribution(normalized),
    ratings: buildRatingDistribution(normalized),
    decades: buildDecadeDistribution(normalized),
    topDirectors: buildTopDirectors(normalized),
    runtime: buildRuntimeDistribution(normalized),
    recommendations: [...normalized].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 6),
  }
}

export function buildCommunityFeed(movies) {
  const normalized = normalizeMovies(movies.length ? movies : fallbackMovies)
  const reviews = normalized
    .flatMap((movie, index) =>
      (movie.reviews || []).map((review, reviewIndex) => ({
        id: `${movie.id}-${reviewIndex}`,
        movie_id: movie.id,
        movie_title: movie.title,
        user_name: review.user_name || review.user || 'Cinephile',
        content: review.content,
        rating: review.rating || movie.rating || 0,
        spoiler: Boolean(review.spoiler),
        created_at: review.created_at || new Date(Date.now() - (index * 9 + reviewIndex) * 3_600_000).toISOString(),
      })),
    )
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  const reviewers = new Map()
  for (const review of reviews) {
    const current = reviewers.get(review.user_name) || { name: review.user_name, reviews: 0, avg: 0 }
    current.reviews += 1
    current.avg += Number(review.rating || 0)
    reviewers.set(review.user_name, current)
  }

  const popularReviewers = [...reviewers.values()]
    .map((reviewer) => ({
      ...reviewer,
      avg: Number((reviewer.avg / Math.max(reviewer.reviews, 1)).toFixed(1)),
    }))
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, 8)

  return {
    reviews,
    reviewers: popularReviewers,
    discussions: [
      { title: 'Best third acts of the decade', replies: 128, heat: 'Hot' },
      { title: 'Villeneuve soundscapes ranked', replies: 76, heat: 'Rising' },
      { title: 'Comfort films with impossible production design', replies: 54, heat: 'New' },
    ],
  }
}

export function pickMoodMovies(movies, mood, limit = 4) {
  const source = normalizeMovies(movies.length ? movies : fallbackMovies)
  const genres = moodRules[mood] || []
  return [...source]
    .map((movie) => {
      const genreScore = (movie.genres || []).reduce((score, genre) => score + (genres.includes(genre) ? 3 : 0), 0)
      const ratingScore = Number(movie.rating || 0)
      const runtimeScore = mood === 'Pulse-Pounding' ? Math.max(0, 150 - Number(movie.runtime || 0)) / 40 : 0
      return { movie, score: genreScore + ratingScore / 2 + runtimeScore }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.movie)
}

export function buildSimilarMovies(movie, movies, limit = 8) {
  if (!movie) return []
  const source = normalizeMovies(movies.length ? movies : fallbackMovies).filter((item) => item.id !== movie.id)
  return [...source]
    .map((candidate) => {
      const sharedGenres = (movie.genres || []).filter((genre) => (candidate.genres || []).includes(genre)).length
      const sharedDirectors = (movie.directors || []).filter((director) => (candidate.directors || []).includes(director)).length
      const sharedCast = (movie.cast || []).filter((person) => (candidate.cast || []).includes(person)).length
      const ratingGap = Math.max(0, 10 - Math.abs(Number(candidate.rating || 0) - Number(movie.rating || 0)))
      return { movie: candidate, score: sharedGenres * 4 + sharedDirectors * 3 + sharedCast + ratingGap }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.movie)
}

export function compareMovies(left, right) {
  if (!left || !right) return []
  return [
    {
      key: 'rating',
      label: 'IMDb rating',
      left: Number(left.rating || 0),
      right: Number(right.rating || 0),
      format: (value) => Number(value).toFixed(1),
    },
    {
      key: 'year',
      label: 'Release year',
      left: Number(left.year || 0),
      right: Number(right.year || 0),
      format: (value) => `${value}`,
    },
    {
      key: 'runtime',
      label: 'Runtime',
      left: Number(left.runtime || 0),
      right: Number(right.runtime || 0),
      format: (value) => `${value}m`,
    },
    {
      key: 'genres',
      label: 'Genre count',
      left: (left.genres || []).length,
      right: (right.genres || []).length,
      format: (value) => `${value}`,
    },
    {
      key: 'cast',
      label: 'Cast size',
      left: (left.cast || []).length,
      right: (right.cast || []).length,
      format: (value) => `${value}`,
    },
    {
      key: 'directors',
      label: 'Directors',
      left: (left.directors || []).length,
      right: (right.directors || []).length,
      format: (value) => `${value}`,
    },
  ]
}

export function pickDefaultComparisonMovies(movies = fallbackMovies) {
  const normalized = normalizeMovies(movies.length ? movies : fallbackMovies)
  return [normalized[0], normalized[1]].filter(Boolean)
}

export function buildLocalWatchlistSections(state, movies = fallbackMovies) {
  const normalized = normalizeMovies(movies.length ? movies : fallbackMovies)
  const byId = new Map(normalized.map((movie) => [movie.id, movie]))
  const sections = {}
  for (const key of ['watchlist', 'favorite', 'watched']) {
    sections[key] = (state?.[key] || []).map((id) => byId.get(id)).filter(Boolean)
  }
  return sections
}
