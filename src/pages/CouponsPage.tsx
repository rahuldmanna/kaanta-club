import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CouponCard } from '../components/CouponCard'
import { Button, Input } from '../components/ui'
import { COUPONS } from '../data/coupons'
import { usePricing } from '../hooks/usePricing'
import { formatINR } from '../lib/format'
import { evaluateCoupon, type CouponEvaluation } from '../lib/pricing'
import { useBagStore } from '../store/bagStore'
import type { Coupon } from '../types'

interface EvaluatedCoupon {
  coupon: Coupon
  evaluation: CouponEvaluation
}

function getBestOfferCode(available: EvaluatedCoupon[]): string | null {
  if (available.length === 0) return null

  const best = [...available].sort((a, b) => {
    if (b.evaluation.discount !== a.evaluation.discount) {
      return b.evaluation.discount - a.evaluation.discount
    }
    return a.coupon.minOrder - b.coupon.minOrder
  })[0]

  return best.coupon.code
}

export function CouponsPage() {
  const navigate = useNavigate()
  const pricing = usePricing()
  const couponCode = useBagStore((state) => state.couponCode)
  const applyCoupon = useBagStore((state) => state.applyCoupon)
  const removeCoupon = useBagStore((state) => state.removeCoupon)
  const pushNotice = useBagStore((state) => state.pushNotice)

  const [manualCode, setManualCode] = useState('')
  const [manualError, setManualError] = useState<string | null>(null)

  const { available, unavailable, bestOfferCode } = useMemo(() => {
    const entries = COUPONS.map((coupon) => ({
      coupon,
      evaluation: evaluateCoupon(coupon, pricing.subtotal),
    }))
    const eligible = entries.filter((entry) => entry.evaluation.eligible)
    const ineligible = entries.filter((entry) => !entry.evaluation.eligible)
    return {
      available: eligible,
      unavailable: ineligible,
      bestOfferCode: getBestOfferCode(eligible),
    }
  }, [pricing.subtotal])

  function handleApply(code: string) {
    const normalized = code.trim().toUpperCase()
    const result = applyCoupon(normalized)
    if (result.ok) {
      setManualError(null)
      pushNotice({ message: `${normalized} applied`, tone: 'success' })
      navigate('/bag')
    } else {
      pushNotice({
        message: result.error ?? 'Could not apply coupon.',
        tone: 'error',
      })
    }
  }

  function handleManualSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalized = manualCode.trim().toUpperCase()
    const result = applyCoupon(normalized)
    if (result.ok) {
      setManualError(null)
      pushNotice({ message: `${normalized} applied`, tone: 'success' })
      navigate('/bag')
    } else {
      setManualError(result.error ?? 'Could not apply coupon.')
    }
  }

  function handleRemove() {
    if (!couponCode) return
    removeCoupon()
    pushNotice({ message: `${couponCode} removed`, tone: 'info' })
  }

  function handleCopied(code: string) {
    pushNotice({ message: `Copied ${code}`, tone: 'info' })
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header className="flex flex-col gap-3">
        <Link
          to="/bag"
          className="inline-flex min-h-[44px] w-fit items-center font-mono text-sm font-medium text-ink underline underline-offset-4 hover:text-ink/75 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          ← Back to bag
        </Link>

        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Coupons
          </h1>
          <p className="border-[3px] border-ink bg-cream px-3.5 py-1.5 font-mono text-sm font-medium text-ink shadow-brut-sm">
            Subtotal: {formatINR(pricing.subtotal)}
          </p>
        </div>
      </header>

      <section
        aria-label="Enter coupon code"
        className="border-[3px] border-ink bg-cream p-4 shadow-brut sm:p-5"
      >
        <form
          onSubmit={handleManualSubmit}
          noValidate
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <Input
              label="Enter coupon code"
              placeholder="e.g. SPIKY15"
              value={manualCode}
              autoComplete="off"
              onChange={(event) => {
                setManualCode(event.target.value)
                if (manualError) setManualError(null)
              }}
              aria-invalid={Boolean(manualError)}
              aria-describedby={manualError ? 'manual-coupon-error' : undefined}
              className="font-mono uppercase"
            />
          </div>
          <Button type="submit" variant="primary" className="sm:w-auto">
            Apply
          </Button>
        </form>

        <div
          id="manual-coupon-error"
          role="status"
          aria-live="polite"
          className="mt-2 min-h-[1.25rem]"
        >
          {manualError ? (
            <p className="border-l-4 border-error bg-error/15 px-2 py-1 font-mono text-xs font-medium text-ink">
              ⚠ {manualError}
            </p>
          ) : null}
        </div>
      </section>

      {pricing.itemCount === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-[3px] border-ink bg-tangerine p-4 font-mono text-sm font-medium text-ink shadow-brut">
          <span>Add items to see which coupons you can use</span>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center font-bold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            Browse plants →
          </Link>
        </div>
      ) : null}

      {available.length > 0 ? (
        <section aria-labelledby="available-coupons-heading" className="flex flex-col gap-4">
          <h2
            id="available-coupons-heading"
            className="text-2xl font-extrabold tracking-tight text-ink"
          >
            Available ({available.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {available.map(({ coupon, evaluation }) => (
              <CouponCard
                key={coupon.code}
                coupon={coupon}
                evaluation={evaluation}
                isApplied={couponCode?.toUpperCase() === coupon.code.toUpperCase()}
                isBestOffer={coupon.code === bestOfferCode}
                onApply={handleApply}
                onRemove={handleRemove}
                onCopied={handleCopied}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="unavailable-coupons-heading" className="flex flex-col gap-4">
        <h2
          id="unavailable-coupons-heading"
          className="text-2xl font-extrabold tracking-tight text-ink"
        >
          Unavailable ({unavailable.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {unavailable.map(({ coupon, evaluation }) => (
            <CouponCard
              key={coupon.code}
              coupon={coupon}
              evaluation={evaluation}
              isApplied={false}
              onApply={handleApply}
              onRemove={handleRemove}
              onCopied={handleCopied}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
