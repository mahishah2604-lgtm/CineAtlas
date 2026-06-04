import { useState } from 'react'
import { FALLBACK_POSTER, posterOrFallback } from '../utils/poster'
import Skeleton from './ui/Skeleton'
import { cn } from '../utils/cn'

export default function MoviePoster({ src, alt, className = '' }) {
  const [loaded, setLoaded] = useState(false)
  const [source, setSource] = useState(posterOrFallback(src))

  return (
    <div className={cn('relative aspect-[2/3] overflow-hidden rounded-[1.75rem] bg-surface', className)}>
      {!loaded ? <Skeleton className="absolute inset-0 rounded-[inherit]" /> : null}
      <img
        src={source}
        alt={alt}
        loading="lazy"
        className={cn(
          'absolute inset-0 h-full w-full object-cover transition duration-500',
          loaded ? 'scale-100 opacity-100' : 'scale-[1.02] opacity-0',
        )}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setSource(FALLBACK_POSTER)
          setLoaded(true)
        }}
      />
    </div>
  )
}
