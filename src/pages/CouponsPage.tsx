import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CouponCard } from '../components/CouponCard'
import { COUPONS } from '../data/coupons'
import { usePricing } from '../hooks/usePricing'
import { formatINR } from '../lib/format'
import { evaluateCoupon } from '../lib/pricing'
import { useBagStore } from '../store/bagStore'

export function CouponsPage() {
  const navigate = useNavigate()
  const pricing = usePricing()
  const couponCode = useBagStore((state) => state.couponCode)
  const applyCoupon = useBagStore((state) => state.applyCoupon)
  const removeCoupon = useBagStore((state) => state.removeCoupon)
  const pushNotice = useBagStore((state) => state.pushNotice)

  const { available, unavailable } = useMemo(() => {
    const entries = COUPONS.map((coupon) => ({
      coupon,
      evaluation: evaluateCoupon(coupon, pricing.subtotal),
    }))
    return {
      available: entries.filter((entry) => entry.evaluation.eligible),
      unavailable: entries.filter((entry) => !entry.evaluation.eligible),
    }
  }, [pricing.subtotal])

  function handleApply(code: string) {
    const result = applyCoupon(code)
    if (result.ok) {
      pushNotice({ message: `${code} applied`, tone: 'success' })
      navigate('/bag')
    } else {
      pushNotice({
        message: result.error ?? 'Could not apply coupon.',
        tone: 'error',
      })
    }
  }

  function handleRemove() {
    if (!couponCode) return
    removeCoupon()
    pushNotice({ message: `${couponCode} removed`, tone: 'info' })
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
                onApply={handleApply}
                onRemove={handleRemove}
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
            />
          ))}
        </div>
      </section>
    </div>
  )
}
