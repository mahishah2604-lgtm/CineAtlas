const STORAGE_KEY = 'cineatlas_watchlist'

const emptyState = {
  watchlist: [],
  favorite: [],
  watched: [],
  movies: {},
}

function parseState() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return {
      ...emptyState,
      ...(value || {}),
      watchlist: Array.isArray(value?.watchlist) ? value.watchlist : [],
      favorite: Array.isArray(value?.favorite) ? value.favorite : [],
      watched: Array.isArray(value?.watched) ? value.watched : [],
      movies: value?.movies && typeof value.movies === 'object' ? value.movies : {},
    }
  } catch {
    return emptyState
  }
}

function persist(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent('cineatlas-watchlist', { detail: state }))
  return state
}

export function getWatchlistState() {
  return parseState()
}

export function getSavedStatus(movieId) {
  const state = parseState()
  if (state.favorite.includes(movieId)) return 'favorite'
  if (state.watched.includes(movieId)) return 'watched'
  if (state.watchlist.includes(movieId)) return 'watchlist'
  return ''
}

export function saveMovieLocal(movie, status = 'watchlist') {
  const state = parseState()
  const cleanMovie = {
    id: movie.id,
    title: movie.title,
    poster: movie.poster,
    backdrop: movie.backdrop,
    rating: movie.rating,
    genres: movie.genres || [],
    year: movie.year,
    runtime: movie.runtime,
    overview: movie.overview,
    cast: movie.cast || [],
    directors: movie.directors || [],
    trailer: movie.trailer,
    reviews: movie.reviews || [],
    related_movies: movie.related_movies || [],
  }

  const next = {
    ...state,
    movies: { ...state.movies, [movie.id]: cleanMovie },
  }

  for (const key of ['watchlist', 'favorite', 'watched']) {
    next[key] = next[key].filter((id) => id !== movie.id)
  }

  next[status] = [movie.id, ...next[status]]
  return persist(next)
}

export function removeMovieLocal(movieId) {
  const state = parseState()
  const next = {
    ...state,
    watchlist: state.watchlist.filter((id) => id !== movieId),
    favorite: state.favorite.filter((id) => id !== movieId),
    watched: state.watched.filter((id) => id !== movieId),
    movies: { ...state.movies },
  }
  delete next.movies[movieId]
  return persist(next)
}

export function moviesForStatus(status, fallbackMovies = []) {
  const state = parseState()
  const fallbackById = new Map(fallbackMovies.map((movie) => [movie.id, movie]))
  return (state[status] || [])
    .map((id) => state.movies[id] || fallbackById.get(id))
    .filter(Boolean)
}

export function watchlistCount() {
  const state = parseState()
  return state.watchlist.length + state.favorite.length + state.watched.length
}
