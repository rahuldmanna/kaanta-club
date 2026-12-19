import type { HTMLAttributes } from 'react'

export type StickerVariant = 'pink' | 'tangerine' | 'lime' | 'cream'

export interface StickerProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: StickerVariant
  angle?: 'left' | 'right' | 'flat'
}

const variantClasses: Record<StickerVariant, string> = {
  pink: 'bg-pink text-ink',
  tangerine: 'bg-tangerine text-ink',
  lime: 'bg-lime text-ink',
  cream: 'bg-cream text-ink',
}

const angleClasses = {
  left: '-rotate-3',
  right: 'rotate-3',
  flat: 'rotate-0',
}

export function Sticker({
  variant = 'pink',
  angle = 'left',
  className = '',
  children,
  ...props
}: StickerProps) {
  return (
    <span
      className={[
        'inline-block border-[3px] border-ink px-2.5 py-1 font-mono text-xs font-medium uppercase tracking-wide shadow-brut-sm motion-reduce:rotate-0',
        variantClasses[variant],
        angleClasses[angle],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </span>
  )
}
