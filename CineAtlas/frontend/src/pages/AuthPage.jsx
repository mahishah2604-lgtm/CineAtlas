import { useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import { useAuth } from '../context/AuthContext.jsx'

const loginDefaults = { email: '', password: '' }
const signupDefaults = { name: '', email: '', password: '' }

export default function AuthPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, signup, token } = useAuth()
  const [mode, setMode] = useState('login')
  const [loginForm, setLoginForm] = useState(loginDefaults)
  const [signupForm, setSignupForm] = useState(signupDefaults)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const redirectTo = useMemo(() => {
    const params = new URLSearchParams(location.search)
    return params.get('redirect') || '/profile'
  }, [location.search])

  if (token) return <Navigate to={redirectTo} replace />

  const submitLogin = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await login(loginForm)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err?.response?.data?.detail || 'Login failed. Please check your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  const submitSignup = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await signup(signupForm)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err?.response?.data?.detail || 'Signup failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Account"
        title="Sign in or create your CineAtlas profile"
        description="Use your account to unlock watchlists, reviews, comparisons, analytics, and persistent profile data."
      />

      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <Card hover={false} className="space-y-5">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${mode === 'login' ? 'bg-primary/12 text-primary' : 'bg-white/[0.04] text-muted hover:text-text'}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${mode === 'signup' ? 'bg-primary/12 text-primary' : 'bg-white/[0.04] text-muted hover:text-text'}`}
            >
              Sign Up
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={submitLogin} className="space-y-4">
              <input
                type="email"
                value={loginForm.email}
                onChange={(event) => setLoginForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="Email address"
                className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
              />
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Password"
                className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
              />
              {error ? <p className="text-sm text-primary">{error}</p> : null}
              <Button type="submit" className="w-full" disabled={submitting || !loginForm.email || !loginForm.password}>
                {submitting ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>
          ) : (
            <form onSubmit={submitSignup} className="space-y-4">
              <input
                value={signupForm.name}
                onChange={(event) => setSignupForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Your name"
                className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
              />
              <input
                type="email"
                value={signupForm.email}
                onChange={(event) => setSignupForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="Email address"
                className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
              />
              <input
                type="password"
                value={signupForm.password}
                onChange={(event) => setSignupForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Create password"
                className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
              />
              {error ? <p className="text-sm text-primary">{error}</p> : null}
              <Button type="submit" className="w-full" disabled={submitting || !signupForm.name || !signupForm.email || !signupForm.password}>
                {submitting ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>
          )}
        </Card>

        <Card hover={false} className="space-y-5">
          <p className="section-kicker">What unlocks after sign-in</p>
          <div className="grid gap-3">
            {[
              'Persistent watchlist, folders, tags, and custom lists',
              'Community reviews, comments, likes, and discussions',
              'Profile analytics with watch history and favorite genres',
              'Side-by-side comparisons you can build from real catalog search',
            ].map((item) => (
              <div key={item} className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-text">
                {item}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
