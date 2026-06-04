import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, movieApi } from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('cineatlas_token'))
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('cineatlas_user')
    return raw ? JSON.parse(raw) : null
  })
  const [profile, setProfile] = useState(null)

  const persist = (payload) => {
    localStorage.setItem('cineatlas_token', payload.token)
    localStorage.setItem('cineatlas_user', JSON.stringify(payload.user))
    setToken(payload.token)
    setUser(payload.user)
  }

  const login = async (payload) => persist(await authApi.login(payload))
  const signup = async (payload) => persist(await authApi.signup(payload))
  const logout = () => {
    localStorage.removeItem('cineatlas_token')
    localStorage.removeItem('cineatlas_user')
    setToken(null)
    setUser(null)
    setProfile(null)
  }

  useEffect(() => {
    let ignore = false
    if (!token) return undefined
    authApi.me()
      .then((data) => {
        if (ignore) return
        if (data?.user) {
          localStorage.setItem('cineatlas_user', JSON.stringify(data.user))
          setUser(data.user)
        }
        setProfile(data?.profile || null)
      })
      .catch(() => {
        if (!ignore) {
          localStorage.removeItem('cineatlas_token')
          localStorage.removeItem('cineatlas_user')
          setToken(null)
          setUser(null)
          setProfile(null)
        }
      })
    return () => {
      ignore = true
    }
  }, [token])

  const refreshMe = async () => {
    if (!token) return null
    const data = await authApi.me()
    if (data?.user) {
      localStorage.setItem('cineatlas_user', JSON.stringify(data.user))
      setUser(data.user)
    }
    setProfile(data?.profile || null)
    return data
  }

  const saveMovie = async (movieId, status = 'watchlist', options = {}) => {
    if (!token) throw new Error('Sign in to save movies')
    return movieApi.watchlist({ movie_id: movieId, status, ...options })
  }

  const value = useMemo(() => ({ token, user, profile, login, signup, logout, saveMovie, refreshMe }), [token, user, profile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
