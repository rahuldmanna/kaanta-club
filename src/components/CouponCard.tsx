import { useEffect, useId, useRef, useState } from 'react'
import { formatDate, formatINR } from '../lib/format'
import type { CouponEvaluation } from '../lib/pricing'
import type { Coupon } from '../types'
import { Button, Sticker } from './ui'

export interface CouponCardProps {
  coupon: Coupon
  evaluation: CouponEvaluation
  isApplied: boolean
  isBestOffer?: boolean
  onApply: (code: string) => void
  onRemove: () => void
  onCopied?: (code: string) => void
}

async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to execCommand fallback.
    }
  }

  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(area)
    return copied
  } catch {
    return false
  }
}

export function CouponCard({
  coupon,
  evaluation,
  isApplied,
  isBestOffer = false,
  onApply,
  onRemove,
  onCopied,
}: CouponCardProps) {
  const [copied, setCopied] = useState(false)
  const [termsOpen, setTermsOpen] = useState(false)
  const copyTimerRef = useRef<number | null>(null)
  const termsId = useId()

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const isAvailable = evaluation.eligible
  const isExpired = Boolean(evaluation.reason?.startsWith('This coupon wilted'))
  const expiryLabel = `${isExpired ? 'Expired on' : 'Valid till'} ${formatDate(coupon.expiresAt)}`

  async function handleCopy() {
    const ok = await copyText(coupon.code)
    if (!ok) return

    setCopied(true)
    onCopied?.(coupon.code)
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <article
      className={[
        'flex flex-col gap-4 border-[3px] border-ink p-5 text-ink',
        isAvailable ? 'bg-cream shadow-brut' : 'bg-ink/5 opacity-80',
      ].join(' ')}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-block border-[3px] border-dashed border-ink bg-cream px-3 py-1 font-mono text-sm font-medium uppercase tracking-wider text-ink">
            {coupon.code}
          </span>
          {isBestOffer && isAvailable ? (
            <Sticker variant="tangerine" angle="left">
              BEST OFFER
            </Sticker>
          ) : null}
          {isApplied ? (
            <Sticker variant="lime" angle="flat">
              ✓ Applied
            </Sticker>
          ) : isAvailable ? (
            <Sticker variant="pink" angle="right">
              Save {formatINR(evaluation.discount)}
            </Sticker>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isApplied ? (
            <Button
              variant="secondary"
              onClick={onRemove}
              aria-label={`Remove coupon ${coupon.code}`}
              className="px-4 text-sm"
            >
              Remove
            </Button>
          ) : isAvailable ? (
            <Button
              variant="primary"
              onClick={() => onApply(coupon.code)}
              aria-label={`Apply coupon ${coupon.code}`}
              className="px-4 text-sm"
            >
              Apply
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="font-sans text-lg font-extrabold leading-snug text-ink">{coupon.title}</h3>
        <p className="text-sm text-ink/85">{coupon.description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t-2 border-ink/15 pt-3 font-mono text-xs text-ink/80">
        <span>Min order {formatINR(coupon.minOrder)}</span>
        <span>{expiryLabel}</span>
      </div>

      {!isAvailable && evaluation.reason ? (
        <p className="flex items-start gap-1.5 font-mono text-xs font-medium text-ink">
          <span aria-hidden="true">⚠</span>
          <span>{evaluation.reason}</span>
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy coupon code ${coupon.code}`}
          className="inline-flex min-h-[44px] cursor-pointer items-center border-2 border-ink bg-cream px-3 font-mono text-xs font-medium uppercase text-ink hover:bg-lime focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          {copied ? '✓ Copied' : 'Copy code'}
        </button>

        <button
          type="button"
          aria-expanded={termsOpen}
          aria-controls={termsId}
          onClick={() => setTermsOpen((open) => !open)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 font-mono text-xs font-medium uppercase text-ink underline underline-offset-4 hover:text-ink/75 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          <span>Terms</span>
          <span aria-hidden="true">{termsOpen ? '▴' : '▾'}</span>
        </button>
      </div>

      {termsOpen ? (
        <ul
          id={termsId}
          className="list-disc space-y-1 border-t-2 border-dashed border-ink/30 pt-3 pl-5 font-mono text-xs text-ink/85"
        >
          <li>One coupon per order.</li>
          <li>Minimum order of {formatINR(coupon.minOrder)} applies to item total before coupon.</li>
          <li>
            {coupon.type === 'percent' && coupon.maxDiscount !== undefined
              ? `Maximum discount capped at ${formatINR(coupon.maxDiscount)}.`
              : `Flat discount of ${formatINR(coupon.value)} (capped at item subtotal).`}
          </li>
          <li>{expiryLabel}.</li>
        </ul>
      ) : null}
    </article>
  )
}
