import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import DashboardLayout from '../layouts/DashboardLayout'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import { chartTheme, colors } from '../design/tokens'
import { useAuth } from '../context/AuthContext.jsx'
import { analyticsApi, profileApi } from '../services/api.js'
import { MovieCardSkeleton } from '../components/ui/Skeleton'

export default function AnalyticsPage() {
  const { token } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    if (!token) {
      setAnalytics(null)
      setProfile(null)
      setLoading(false)
      return undefined
    }
    setLoading(true)
    Promise.all([analyticsApi.me(), profileApi.me()])
      .then(([analyticsData, profileData]) => {
        if (ignore) return
        setAnalytics(analyticsData)
        setProfile(profileData)
      })
      .catch(() => {
        if (ignore) return
        setAnalytics(null)
        setProfile(null)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [token])

  const genreBreakdown = (profile?.favorites?.genres || []).map((genre, index) => ({
    genre,
    value: Math.max(6 - index, 1),
  }))

  const statCards = analytics ? [
    { label: 'Movies Watched', value: analytics.movies_watched, detail: 'Titles marked watched in your synced history.' },
    { label: 'Average Rating', value: analytics.average_rating || '0.0', detail: 'Average of every rating you have submitted.' },
    { label: 'Favorite Genre', value: analytics.favorite_genre, detail: 'Most common genre across your watched titles.' },
    { label: 'Watch Time', value: `${analytics.watch_time} min`, detail: 'Total runtime of watched films and shows.' },
  ] : []

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Personal Analytics"
        title="Your movie dashboard"
        description="Track watch patterns, genre gravity, average rating, viewing time, and taste evolution."
      />

      {!token ? (
        <EmptyState
          title="Sign in to unlock personal analytics"
          description="Your watch history, ratings, and genre trends appear here once your account is active."
          actionLabel="Open Profile"
          actionTo="/profile"
        />
      ) : loading ? (
        <div className="grid-cards">
          {Array.from({ length: 4 }).map((_, index) => <MovieCardSkeleton key={index} />)}
        </div>
      ) : (
        <>
          <div className="grid-cards">
            {statCards.map((stat) => (
              <Card key={stat.label} hover={false}>
                <span className="section-kicker">{stat.label}</span>
                <strong className="mt-3 block font-display text-4xl">{stat.value}</strong>
                <p className="mt-3 body-copy">{stat.detail}</p>
              </Card>
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <Card hover={false}>
              <p className="section-kicker">Watch History Snapshot</p>
              <div className="mt-4 space-y-3">
                {(profile?.watch_history || []).slice(0, 6).map((movie) => (
                  <div key={movie.id} className="flex items-center justify-between gap-3 rounded-[1.5rem] border border-white/8 bg-white/[0.03] px-4 py-3">
                    <div>
                      <p className="font-medium text-text">{movie.title}</p>
                      <p className="text-sm text-muted">{(movie.genres || []).slice(0, 2).join(' • ')}</p>
                    </div>
                    <span className="pill">{movie.runtime}m</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card hover={false}>
              <p className="section-kicker">Favorite Genres</p>
              <div className="mt-4 h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={genreBreakdown}>
                    <CartesianGrid stroke={chartTheme.gridStroke} vertical={false} />
                    <XAxis dataKey="genre" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
                    <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={chartTheme.tooltipStyle} />
                    <Bar dataKey="value" fill={colors.accent} radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
