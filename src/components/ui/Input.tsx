import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export function Input({
  label,
  error,
  hint,
  id,
  className = '',
  'aria-describedby': ariaDescribedBy,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`

  const describedBy = [ariaDescribedBy, hint ? hintId : '', error ? errorId : '']
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="font-mono text-xs font-medium uppercase tracking-wide text-ink"
      >
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={[
          'min-h-[44px] w-full border-[3px] border-ink bg-cream px-3 py-2 font-sans text-base text-ink placeholder:text-ink/50',
          'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error ? 'border-error shadow-[4px_4px_0_var(--color-error)]' : 'shadow-brut-sm',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      />
      {hint && !error ? (
        <p id={hintId} className="font-mono text-xs text-ink/75">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="status"
          aria-live="polite"
          className="border-l-4 border-error bg-error/15 px-2 py-1 font-mono text-xs font-medium text-ink"
        >
          ⚠ {error}
        </p>
      ) : null}
    </div>
  )
}
