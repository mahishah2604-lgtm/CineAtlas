import { useEffect, useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import SectionHeader from '../components/ui/SectionHeader'
import { MovieCardSkeleton } from '../components/ui/Skeleton'
import { useAuth } from '../context/AuthContext.jsx'
import { analyticsApi, profileApi } from '../services/api.js'

export default function ProfilePage() {
  const { token, user, refreshMe } = useAuth()
  const [profile, setProfile] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bio, setBio] = useState('')
  const [avatar, setAvatar] = useState('')

  useEffect(() => {
    let ignore = false
    if (!token) {
      setProfile(null)
      setAnalytics(null)
      setLoading(false)
      return undefined
    }
    setLoading(true)
    Promise.all([profileApi.me(), analyticsApi.me()])
      .then(([profileData, analyticsData]) => {
        if (ignore) return
        setProfile(profileData)
        setAnalytics(analyticsData)
        setBio(profileData?.user?.bio || '')
        setAvatar(profileData?.user?.avatar || '')
      })
      .catch(() => {
        if (ignore) return
        setProfile(null)
        setAnalytics(null)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [token])

  const saveProfile = async (event) => {
    event.preventDefault()
    const updated = await profileApi.update({ bio, avatar })
    setProfile(updated)
    await refreshMe()
  }

 const stats = analytics ? [
  { label: 'Movies Watched', value: analytics.movies_watched },
  { label: 'Average Rating', value: analytics.average_rating },
  { label: 'Favorite Genre', value: analytics.favorite_genre },
  { label: 'Watch Time', value: `${analytics.watch_time} min` },

  { label: 'Reviews Written', value: profile?.reviews?.length || 0 },
  { label: 'Watch History', value: profile?.watch_history?.length || 0 },
  { label: 'Lists Created', value: profile?.lists?.length || 0 },
  { label: 'Followers', value: profile?.followers?.length || 0 },
] : []

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Profile"
        title={profile?.user?.name || user?.name || 'Your CineAtlas Profile'}
        description={profile?.user?.email || 'Track favorites, reviews, lists, watch history, and social graph activity from one place.'}
      />

      {!token ? (
        <EmptyState
          title="Sign in to build your profile"
          description="Your favorite genres, directors, actors, reviews, lists, watch history, followers, and following all sync here."
          actionLabel="Explore Discover"
          actionTo="/"
        />
      ) : loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => <MovieCardSkeleton key={index} />)}
        </div>
      ) : !profile ? (
        <EmptyState title="Profile data unavailable" description="CineAtlas couldn’t load your profile right now." actionLabel="Return Home" actionTo="/" />
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_0.85fr]">
            <Card hover={false} className="space-y-5">
              <SectionHeader eyebrow="Identity" title="Taste card" description="Update your visible profile and keep your public presence current." />
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-semibold text-black">
                  {(avatar || profile.user.avatar || profile.user.name || 'C').slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h2 className="font-display text-3xl text-text">{profile.user.name}</h2>
                  <p className="text-sm text-muted">{profile.user.followers_count} followers • {profile.user.following_count} following</p>
                </div>
              </div>
              <form onSubmit={saveProfile} className="grid gap-4">
                <input
                  value={avatar}
                  onChange={(event) => setAvatar(event.target.value)}
                  maxLength={1}
                  placeholder="Avatar letter"
                  className="h-12 rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
                />
                <textarea
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  rows={4}
                  placeholder="Tell CineAtlas what you love to watch."
                  className="w-full rounded-[1.75rem] border border-white/10 bg-white/[0.04] px-4 py-4 text-text outline-none placeholder:text-muted"
                />
                <Button type="submit" className="w-full sm:w-auto">Save Profile</Button>
              </form>
            </Card>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-2">
              {stats.map((stat) => (
                <Card key={stat.label} hover={false}>
                  <span className="section-kicker">{stat.label}</span>
                  <strong className="mt-3 block font-display text-4xl">{stat.value}</strong>
                </Card>
              ))}
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-5">
            <Card hover={false} className="space-y-4">
              <SectionHeader eyebrow="Favorite Genres" title="Genre gravity" description="What your history suggests you return to most." />
              <div className="flex flex-wrap gap-2">
                {(profile.favorites?.genres || []).map((genre) => <span key={genre} className="pill pill-active">{genre}</span>)}
              </div>
            </Card>
            <Card hover={false} className="space-y-4">
              <SectionHeader eyebrow="Favorite Directors" title="Recurring filmmakers" description="Creators most represented in your watched catalog." />
              <div className="flex flex-wrap gap-2">
                {(profile.favorites?.directors || []).map((name) => <span key={name} className="pill">{name}</span>)}
              </div>
            </Card>
            <Card hover={false} className="space-y-4">
              <SectionHeader eyebrow="Favorite Actors" title="Most-seen performers" description="Actors showing up most often across your history." />
              <div className="flex flex-wrap gap-2">
                {(profile.favorites?.actors || []).map((name) => <span key={name} className="pill">{name}</span>)}
              </div>
            </Card>
            <Card hover={false} className="space-y-4">
  <SectionHeader
    eyebrow="Top Actor"
    title="Most watched"
    description="Actor appearing most often in your history."
  />

  <div className="pill pill-active">
    {profile.favorites?.actors?.[0] || 'Unknown'}
  </div>
</Card>

<Card hover={false} className="space-y-4">
  <SectionHeader
    eyebrow="Top Director"
    title="Most watched"
    description="Director appearing most often in your history."
  />

  <div className="pill pill-active">
    {profile.favorites?.directors?.[0] || 'Unknown'}
  </div>
</Card>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_0.8fr]">
            <Card hover={false} className="space-y-5">
              <SectionHeader eyebrow="Reviews" title="Your writing" description="Persisted reviews you’ve published across the catalog." />
              <div className="space-y-4">
                {(profile.reviews || []).map((review) => (
                  <div key={review.id} className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-text">{review.movie_title}</p>
                        <p className="text-sm text-muted">{review.rating}/10</p>
                      </div>
                      <span className="pill">{(review.comments || []).length} comments</span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-text">{review.content}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card hover={false} className="space-y-5">
              <SectionHeader eyebrow="Social Graph" title="Followers and following" description="The people connected to your movie taste graph." />
              <div className="space-y-4">
                <div>
                  <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-muted">Followers</p>
                  <div className="space-y-2">
                    {(profile.followers || []).map((person) => (
                      <div key={person.id} className="rounded-[1.25rem] border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-text">
                        {person.name}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-muted">Following</p>
                  <div className="space-y-2">
                    {(profile.following || []).map((person) => (
                      <div key={person.id} className="rounded-[1.25rem] border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-text">
                        {person.name}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
            <Card hover={false} className="space-y-5">
              <SectionHeader eyebrow="Lists" title="Your collections" description="Custom public and private lists connected to your account." />
              <div className="space-y-3">
                {(profile.lists || []).map((list) => (
                  <div key={list.id} className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4">
                    <p className="font-medium text-text">{list.name}</p>
                    <p className="mt-1 text-sm text-muted">{list.visibility} • {list.movie_ids?.length || 0} titles</p>
                    <p className="mt-2 text-sm leading-6 text-muted">{list.description}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card hover={false} className="space-y-5">
              <SectionHeader eyebrow="Watch History" title="Completed viewing" description="Movies and shows you’ve marked watched from your persistent watchlist." />
              <div className="grid gap-3 sm:grid-cols-2">
                {(profile.watch_history || []).map((movie) => (
                  <div key={movie.id} className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4">
                    <p className="font-medium text-text">{movie.title}</p>
                    <p className="mt-1 text-sm text-muted">{movie.year} • {movie.runtime} min</p>
                    <p className="mt-2 text-sm text-muted">{(movie.genres || []).slice(0, 2).join(' • ')}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
