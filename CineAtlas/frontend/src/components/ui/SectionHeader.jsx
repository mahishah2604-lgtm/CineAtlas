import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function SectionHeader({
  actionLabel = '',
  actionTo = '',
  eyebrow = '',
  title,
  description = '',
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="space-y-2">
        {eyebrow ? <p className="section-kicker">{eyebrow}</p> : null}
        <h2 className="section-title">{title}</h2>
        {description ? <p className="body-copy max-w-2xl text-sm">{description}</p> : null}
      </div>
      {actionTo && actionLabel ? (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-text transition-all duration-300 hover:bg-white/[0.08]"
        >
          <span>{actionLabel}</span>
          <ArrowRight size={16} />
        </Link>
      ) : null}
    </div>
  )
}
