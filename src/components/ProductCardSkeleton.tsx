import { Skeleton } from './ui'

export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col border-[3px] border-ink bg-cream shadow-brut"
    >
      <Skeleton className="aspect-[4/5] w-full border-x-0 border-t-0 border-b-[3px] border-ink/20" />
      <div className="flex flex-col gap-3 p-4">
        <Skeleton className="h-3 w-1/3" bordered={false} />
        <Skeleton className="h-5 w-3/4" bordered={false} />
        <Skeleton className="h-5 w-1/2" bordered={false} />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  )
}
