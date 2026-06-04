import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'

import BaseLayout from './layouts/BaseLayout'

import AnalyticsPage from './pages/AnalyticsPage'
import AuthPage from './pages/AuthPage'
import CommunityPage from './pages/CommunityPage'
import ComparePage from './pages/ComparePage'
import HomePage from './pages/HomePage'
import MovieDetailPage from './pages/MovieDetailPage'
import MoviesPage from './pages/MoviesPage'
import ProfilePage from './pages/ProfilePage'
import SearchPage from './pages/SearchPage'
import WatchlistPage from './pages/WatchlistPage'

import ProtectedRoute from './components/ProtectedRoute'
export default function App() {
  const location = useLocation()

  return (
    <BaseLayout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/movies" element={<MoviesPage kind="movie" />} />
          <Route
            path="/tv-shows"
            element={
              <MoviesPage
                kind="series"
                title="TV Shows"
                subtitle="Prestige series, high-wire thrillers, and bingeable mind-benders pulled from the live catalog."
              />
            }
          />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/movies/:id" element={<MovieDetailPage />} />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/community" element={<CommunityPage />} />
          <Route
            path="/watchlist"
            element={
              <ProtectedRoute>
                <WatchlistPage />
              </ProtectedRoute>
            }
          />
          <Route path="/compare" element={<ComparePage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </BaseLayout>
  )
}