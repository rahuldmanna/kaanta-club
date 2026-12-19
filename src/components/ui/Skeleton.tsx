import type { HTMLAttributes } from 'react'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  bordered?: boolean
}

export function Skeleton({ bordered = true, className = '', ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={[
        'animate-pulse bg-ink/10 motion-reduce:animate-none',
        bordered ? 'border-[3px] border-ink/20' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
}
