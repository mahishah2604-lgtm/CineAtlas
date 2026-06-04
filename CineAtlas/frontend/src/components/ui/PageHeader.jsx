import { cn } from '../../utils/cn'

export default function PageHeader({
  action,
  eyebrow,
  title,
  description,
  className = '',
}) {
  return (
    <div className={cn('page-header', className)}>
      {eyebrow ? <p className="section-kicker">{eyebrow}</p> : null}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <h1 className="page-title text-balance">{title}</h1>
          {description ? <p className="body-copy">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  )
}
