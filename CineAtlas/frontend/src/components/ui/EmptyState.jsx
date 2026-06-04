import { Film } from 'lucide-react'
import Card from './Card'
import Button from './Button'

export default function EmptyState({
  actionLabel = '',
  actionTo = '',
  description,
  icon: Icon = Film,
  title,
}) {
  return (
    <Card hover={false} className="flex flex-col items-start gap-4 border-dashed border-white/12 bg-white/[0.03]">
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/12 text-primary">
        <Icon size={24} />
      </div>
      <div className="space-y-2">
        <h3 className="section-title text-xl">{title}</h3>
        <p className="body-copy">{description}</p>
      </div>
      {actionLabel && actionTo ? <Button to={actionTo}>{actionLabel}</Button> : null}
    </Card>
  )
}
