import { useState } from 'react'
import { Menu, UserRound, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { NavLink } from 'react-router-dom'
import CommandSearch from '../CommandSearch'
import Button from './Button'
import { cn } from '../../utils/cn'

const navItems = [
  { label: 'Discover', to: '/' },
  { label: 'Movies', to: '/movies' },
  { label: 'TV Shows', to: '/tv-shows' },
  { label: 'Compare', to: '/compare' },
  { label: 'Analytics', to: '/analytics' },
  { label: 'Community', to: '/community' },
  { label: 'Watchlist', to: '/watchlist' },
  { label: 'Profile', to: '/profile' },
]

export default function Navbar({ user, onLogout, signedIn }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-bg/80 backdrop-blur-2xl">
     <div className="ui-container flex items-center gap-6 py-4">
<NavLink
  to="/"
  className="flex items-center gap-2 shrink-0"
>
  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-black font-extrabold text-lg">
    CA
  </div>

  <span className="text-xl font-semibold text-white">
    CineAtlas
  </span>
</NavLink>

        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => cn(
                'rounded-full px-4 py-2 text-sm font-medium transition-all duration-300',
                isActive ? 'bg-primary/12 text-primary' : 'text-muted hover:bg-white/[0.05] hover:text-text',
              )}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
        <div className="hidden min-w-[360px] lg:block xl:min-w-[520px]">
            <CommandSearch />
          </div>
          <NavLink
            to="/profile"
            className="hidden items-center gap-3 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-text md:inline-flex"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/90 text-black">
              {user?.name?.[0]?.toUpperCase() || <UserRound size={16} />}
            </span>
            <span className="hidden text-left xl:block">
              <strong className="block">{user?.name || 'Guest'}</strong>
              <small className="block text-xs text-muted">{user?.email || 'Local profile'}</small>
            </span>
          </NavLink>
          {signedIn ? (
            <button
              type="button"
              onClick={onLogout}
              className="hidden rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-muted transition-colors duration-300 hover:text-text md:inline-flex"
            >
              Logout
            </button>
          ) : (
            <Button to="/auth" variant="secondary" className="hidden md:inline-flex">Sign In</Button>
          )}
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-text lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle navigation"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div className="ui-container pb-4 lg:hidden">
        <CommandSearch />
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="ui-container pb-4 lg:hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="glass-panel overflow-hidden p-3">
              <div className="grid gap-2">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) => cn(
                      'rounded-3xl px-4 py-3 text-sm font-medium transition-all duration-300',
                      isActive ? 'bg-primary/12 text-primary' : 'text-muted hover:bg-white/[0.05] hover:text-text',
                    )}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
              <div className="mt-4">
                {signedIn ? (
                  <Button variant="secondary" className="w-full" onClick={onLogout}>Logout</Button>
                ) : (
                  <Button to="/auth" variant="secondary" className="w-full">Sign In</Button>
                )}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
