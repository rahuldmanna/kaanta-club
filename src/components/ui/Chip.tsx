import type { ButtonHTMLAttributes } from 'react'

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-pressed'> {
  selected?: boolean
}

export function Chip({
  selected = false,
  className = '',
  type = 'button',
  children,
  ...props
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={[
        'inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 border-[3px] border-ink px-4 py-1.5 font-mono text-sm font-medium text-ink transition-[transform,box-shadow,background-color] duration-100',
        selected
          ? 'bg-lime font-bold shadow-brut-sm translate-x-[1px] translate-y-[1px]'
          : 'bg-cream shadow-brut hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brut-sm',
        'active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
        'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0',
        'motion-reduce:transition-none',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {selected ? <span aria-hidden="true">✓</span> : null}
      {children}
    </button>
  )
}
