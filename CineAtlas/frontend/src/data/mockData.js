import { fallbackMovies } from './fallbackMovies'

const enrichMovie = (movie, index) => ({
  ...movie,
  metascore: [86, 84, 91, 100, 73, 74, 82, 94, 63, 95][index % 10],
  revenue: [837, 1006, 58, 250, 467, 733, 678, 1147, 294, 214][index % 10],
  budget: [160, 185, 25, 6, 63, 165, 55, 94, 80, 8][index % 10],
  awards: [157, 159, 21, 31, 42, 44, 51, 215, 11, 70][index % 10],
  popularity: [94, 97, 88, 91, 89, 96, 86, 92, 83, 90][index % 10],
  audienceScore: [92, 94, 97, 96, 91, 91, 95, 94, 86, 93][index % 10],
  criticScore: [87, 94, 91, 98, 88, 86, 81, 93, 68, 92][index % 10],
  trend: [
    { day: 'Mon', value: 62 },
    { day: 'Tue', value: 68 },
    { day: 'Wed', value: 64 },
    { day: 'Thu', value: 72 },
    { day: 'Fri', value: 78 },
    { day: 'Sat', value: 85 },
    { day: 'Sun', value: 91 },
  ].map((point, pointIndex) => ({ ...point, value: Math.max(40, point.value - index * 3 + pointIndex * 2) })),
  moodScore: {
    energy: [86, 91, 34, 38, 94, 58, 46, 72, 61, 79][index % 10],
    dark: [78, 96, 42, 91, 64, 44, 22, 55, 93, 73][index % 10],
    uplifting: [38, 21, 97, 28, 46, 87, 96, 76, 19, 40][index % 10],
    mindBending: [95, 52, 18, 44, 88, 91, 22, 37, 89, 63][index % 10],
    emotional: [72, 61, 95, 73, 58, 94, 97, 91, 86, 48][index % 10],
  },
  availability: ['Netflix', 'Prime Video', 'Apple TV'].slice(0, (index % 3) + 1),
})

export const movies = fallbackMovies.map(enrichMovie)

export const featuredMovie = movies.find((movie) => movie.id === 'interstellar-2014') || movies[0]

export const movieSections = [
  { title: 'Trending Now', movies: movies.slice(0, 8) },
  { title: 'Popularity Trends', movies: [...movies].sort((a, b) => b.popularity - a.popularity).slice(0, 8), showTrend: true },
  { title: 'Mood Matched', movies: movies.filter((movie) => movie.moodScore.mindBending > 60 || movie.moodScore.emotional > 80) },
  { title: 'Critic Favorites', movies: [...movies].sort((a, b) => b.criticScore - a.criticScore).slice(0, 8) },
]

export const recommendations = [
  {
    movie: movies.find((movie) => movie.id === 'inception-2010'),
    reason: 'Dream logic, Nolan pacing, high-concept action, and cerebral tension.',
    basedOn: ['Interstellar', 'The Matrix', 'Shutter Island'],
  },
  {
    movie: movies.find((movie) => movie.id === 'arrival-2016') || movies.find((movie) => movie.id === 'interstellar-2014'),
    reason: 'Emotional science fiction with a philosophical core and measured intensity.',
    basedOn: ['Interstellar', 'The Shawshank Redemption', 'The Matrix'],
  },
  {
    movie: movies.find((movie) => movie.id === 'the-dark-knight-2008'),
    reason: 'Crime momentum, iconic performances, and sustained moral pressure.',
    basedOn: ['Inception', 'The Godfather', 'Pulp Fiction'],
  },
].filter((item) => item.movie)

export const communityReviews = [
  { user: 'Maya Chen', handle: '@maya', movie: 'Inception', rating: 9.4, text: 'CineAtlas finally lets me explain why a film works instead of just logging a score.' },
  { user: 'Arjun Rao', handle: '@arjun', movie: 'Interstellar', rating: 9.1, text: 'The mood radar made a weekend watchlist feel oddly personal and accurate.' },
  { user: 'Nora Vale', handle: '@nora', movie: 'The Shawshank Redemption', rating: 9.8, text: 'Clean, emotional, and useful. This is how movie discovery should feel.' },
]

export const analyticsSummary = [
  { label: 'Movies Watched', value: '248', detail: '42 this year' },
  { label: 'Average Rating', value: '8.4', detail: 'High confidence taste profile' },
  { label: 'Favorite Genre', value: 'Sci-Fi', detail: '31% of viewing history' },
  { label: 'Watch Time', value: '496h', detail: 'Across 14 countries' },
]

export const genreBreakdown = [
  { genre: 'Sci-Fi', value: 31 },
  { genre: 'Drama', value: 24 },
  { genre: 'Crime', value: 17 },
  { genre: 'Action', value: 16 },
  { genre: 'Fantasy', value: 12 },
]

export const comparisonMovies = [
  movies.find((movie) => movie.id === 'interstellar-2014'),
  movies.find((movie) => movie.id === 'inception-2010'),
].filter(Boolean)

export const moodOptions = ['Mind-Bending', 'Feel Good', 'Dark', 'Thriller', 'Emotional', 'Motivational', 'Sci-Fi', 'Comedy', 'Romance']

export function findMovieById(id) {
  return movies.find((movie) => movie.id === id) || featuredMovie
}

export function searchMovies(query) {
  const q = query.trim().toLowerCase()
  if (!q) return movies.slice(0, 6)
  return movies.filter((movie) => [movie.title, movie.year, ...(movie.genres || []), ...(movie.cast || [])].join(' ').toLowerCase().includes(q))
}
