import type { ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'danger'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  fullWidth?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-lime text-ink',
  secondary: 'bg-cream text-ink',
  danger: 'bg-error text-ink',
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        'inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border-[3px] border-ink px-5 py-2 font-sans text-base font-extrabold leading-none shadow-brut transition-[transform,box-shadow] duration-100',
        'hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brut-sm',
        'active:translate-x-[4px] active:translate-y-[4px] active:shadow-none',
        'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:active:translate-x-0 disabled:active:translate-y-0',
        'motion-reduce:transition-none',
        variantClasses[variant],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
}
