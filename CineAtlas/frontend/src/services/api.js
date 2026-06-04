import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 12000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cineatlas_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const movieApi = {
  trending: (params = {}) => api.get('/movies/trending', { params }).then((res) => res.data),
  catalog: (params = {}) => api.get('/movies/trending', { params }).then((res) => res.data),
  discover: (params = {}) => api.get('/movies/discover', { params }).then((res) => res.data),
  search: (q, params = {}) => api.get('/movies/search', { params: { q, ...params } }).then((res) => res.data),
  searchInsights: (params = {}) => api.get('/movies/search/insights', { params }).then((res) => res.data),
  details: (id) => api.get(`/movies/${id}`).then((res) => res.data),
  compare: (ids) => api.get('/movies/compare', { params: { ids: ids.join(',') } }).then((res) => res.data),
  review: (movieId, payload) => api.post(`/movies/${movieId}/reviews`, payload).then((res) => res.data),
  rate: (movieId, rating) => api.post(`/movies/${movieId}/rating`, { movie_id: movieId, rating }).then((res) => res.data),
  watchlist: (payload) => api.post('/movies/watchlist', payload).then((res) => res.data),
  removeWatchlist: (movieId) => api.delete(`/movies/watchlist/${movieId}`).then((res) => res.data),
  myWatchlist: () => api.get('/movies/watchlist/me').then((res) => res.data),
}

export const authApi = {
  signup: (payload) => api.post('/auth/signup', payload).then((res) => res.data),
  login: (payload) => api.post('/auth/login', payload).then((res) => res.data),
  me: () => api.get('/auth/me').then((res) => res.data),
}

export const analyticsApi = {
  genres: () => api.get('/analytics/genres').then((res) => res.data),
  ratings: () => api.get('/analytics/ratings').then((res) => res.data),
  overview: () => api.get('/analytics/overview').then((res) => res.data),
  me: () => api.get('/analytics/me').then((res) => res.data),
}

export const communityApi = {
  overview: () => api.get('/community/overview').then((res) => res.data),
  feed: (params = {}) => api.get('/community/feed', { params }).then((res) => res.data),
  reviews: (params = {}) => api.get('/community/reviews', { params }).then((res) => res.data),
  likeReview: (reviewId) => api.post(`/community/reviews/${reviewId}/like`).then((res) => res.data),
  commentReview: (reviewId, content) => api.post(`/community/reviews/${reviewId}/comments`, { content }).then((res) => res.data),
  discussions: (params = {}) => api.get('/community/discussions', { params }).then((res) => res.data),
  createDiscussion: (payload) => api.post('/community/discussions', payload).then((res) => res.data),
  likeDiscussion: (discussionId) => api.post(`/community/discussions/${discussionId}/like`).then((res) => res.data),
  commentDiscussion: (discussionId, content) => api.post(`/community/discussions/${discussionId}/comments`, { content }).then((res) => res.data),
  lists: (params = {}) => api.get('/community/lists', { params }).then((res) => res.data),
  createList: (payload) => api.post('/community/lists', payload).then((res) => res.data),
  updateList: (listId, payload) => api.patch(`/community/lists/${listId}`, payload).then((res) => res.data),
  likeList: (listId) => api.post(`/community/lists/${listId}/like`).then((res) => res.data),
  addMovieToList: (listId, movieId) => api.post(`/community/lists/${listId}/movies/${movieId}`).then((res) => res.data),
  removeMovieFromList: (listId, movieId) => api.delete(`/community/lists/${listId}/movies/${movieId}`).then((res) => res.data),
}

export const profileApi = {
  me: () => api.get('/profile/me').then((res) => res.data),
  update: (payload) => api.patch('/profile/me', payload).then((res) => res.data),
  details: (userId) => api.get(`/profile/${userId}`).then((res) => res.data),
  toggleFollow: (userId) => api.post(`/profile/${userId}/follow`).then((res) => res.data),
}

export default api
