import { cn } from '../utils/cn'

export default function StatsBadge({ label, value, tone = 'muted' }) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-3 rounded-full border px-4 py-2 text-sm font-medium shadow-soft backdrop-blur-xl',
        tone === 'primary'
          ? 'border-primary/20 bg-primary text-black'
          : 'border-white/10 bg-white/[0.05] text-text',
      )}
      aria-label={`${label}: ${value}`}
    >
      <span className={cn('text-xs uppercase tracking-[0.18em]', tone === 'primary' ? 'text-black/70' : 'text-muted')}>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
