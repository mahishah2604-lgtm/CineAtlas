import { cn } from '../../utils/cn'

export default function Skeleton({ className = '' }) {
  return (
    <div
      className={cn(
        'animate-shimmer rounded-[inherit] bg-shimmer bg-[length:200%_100%]',
        className,
      )}
      aria-hidden="true"
    />
  )
}

export function MovieCardSkeleton() {
  return (
    <div className="card-panel overflow-hidden">
      <Skeleton className="aspect-[2/3] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 rounded-full" />
        <Skeleton className="h-4 w-2/3 rounded-full" />
      </div>
    </div>
  )
}

export function HeroSkeleton() {
  return (
    <div className="glass-panel overflow-hidden p-6 sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_360px]">
        <div className="space-y-4">
          <Skeleton className="h-4 w-32 rounded-full" />
          <Skeleton className="h-16 w-4/5 rounded-[2rem]" />
          <Skeleton className="h-6 w-full rounded-full" />
          <Skeleton className="h-6 w-5/6 rounded-full" />
          <div className="flex flex-wrap gap-3 pt-2">
            <Skeleton className="h-11 w-32 rounded-full" />
            <Skeleton className="h-11 w-40 rounded-full" />
          </div>
        </div>
        <Skeleton className="aspect-[4/5] rounded-4xl" />
      </div>
    </div>
  )
}
