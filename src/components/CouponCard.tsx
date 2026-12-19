import { formatDate, formatINR } from '../lib/format'
import type { CouponEvaluation } from '../lib/pricing'
import type { Coupon } from '../types'
import { Button, Sticker } from './ui'

export interface CouponCardProps {
  coupon: Coupon
  evaluation: CouponEvaluation
  isApplied: boolean
  onApply: (code: string) => void
  onRemove: () => void
}

export function CouponCard({
  coupon,
  evaluation,
  isApplied,
  onApply,
  onRemove,
}: CouponCardProps) {
  const isAvailable = evaluation.eligible
  const isExpired = Boolean(evaluation.reason?.startsWith('This coupon wilted'))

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
          {isApplied ? (
            <Sticker variant="lime" angle="flat">
              ✓ Applied
            </Sticker>
          ) : isAvailable ? (
            <Sticker variant="tangerine" angle="left">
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
        <span>
          {isExpired ? 'Expired on' : 'Valid till'} {formatDate(coupon.expiresAt)}
        </span>
      </div>

      {!isAvailable && evaluation.reason ? (
        <p className="flex items-start gap-1.5 font-mono text-xs font-medium text-ink">
          <span aria-hidden="true">⚠</span>
          <span>{evaluation.reason}</span>
        </p>
      ) : null}
    </article>
  )
}
