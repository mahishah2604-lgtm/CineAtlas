import { Link } from 'react-router-dom'

const footerGroups = [
  {
    title: 'Explore',
    links: [
      { label: 'Discover', to: '/' },
      { label: 'Movies', to: '/movies' },
      { label: 'TV Shows', to: '/tv-shows' },
    ],
  },
  {
    title: 'Tools',
    links: [
      { label: 'Compare', to: '/compare' },
      { label: 'Analytics', to: '/analytics' },
      { label: 'Watchlist', to: '/watchlist' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'Reviews', to: '/community' },
      { label: 'Search', to: '/search' },
      { label: 'Profile', to: '/profile' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="mt-18 border-t border-white/8">
      <div className="ui-container py-10 sm:py-12">
        <div className="glass-panel grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="space-y-4">
            <p className="section-kicker">CineAtlas Foundation</p>
            <h2 className="section-title max-w-xl">A premium cinema interface system built for discovery, comparison, and taste intelligence.</h2>
            <p className="body-copy">
              The new foundation unifies navigation, cards, spacing, typography, motion, and empty states so every surface feels like part of one product.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {footerGroups.map((group) => (
              <div key={group.title} className="space-y-3">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-primary/80">{group.title}</h3>
                <div className="grid gap-2">
                  {group.links.map((link) => (
                    <Link key={link.to} to={link.to} className="text-sm text-muted transition-colors duration-300 hover:text-text">
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
