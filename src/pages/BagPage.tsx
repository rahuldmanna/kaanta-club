import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BagItemCard } from '../components/BagItemCard'
import { PriceBreakdown } from '../components/PriceBreakdown'
import { Button } from '../components/ui'
import { PRODUCTS } from '../data/products'
import { usePricing } from '../hooks/usePricing'
import { formatINR } from '../lib/format'
import { FREE_DELIVERY_THRESHOLD, getLineKey } from '../lib/pricing'
import { useBagStore } from '../store/bagStore'

function DriedCactusIllustration() {
  return (
    <svg
      width="140"
      height="140"
      viewBox="0 0 140 140"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="104" cy="30" r="14" fill="#FF8A1F" stroke="#141414" strokeWidth="3" />
      <path d="M18 118 H122" stroke="#141414" strokeWidth="3" strokeLinecap="square" />
      <path
        d="M46 92 H94 L88 118 H52 Z"
        fill="#FF5CA8"
        stroke="#141414"
        strokeWidth="3"
        strokeLinejoin="miter"
      />
      <rect x="40" y="84" width="60" height="10" fill="#FFF6E5" stroke="#141414" strokeWidth="3" />
      <path d="M72 94 L68 104 L74 110" stroke="#141414" strokeWidth="2.5" />
      <path
        d="M64 84 V44 C64 36 76 36 76 44 V84"
        fill="#C8F04A"
        stroke="#141414"
        strokeWidth="3"
      />
      <path
        d="M64 62 H50 C45 62 45 68 45 72"
        stroke="#141414"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M64 62 H50 C45 62 45 68 45 72"
        stroke="#C8F04A"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M76 54 H88 C94 54 94 60 94 66"
        stroke="#141414"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M76 54 H88 C94 54 94 60 94 66"
        stroke="#C8F04A"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M66 50 L68 52 M68 50 L66 52" stroke="#141414" strokeWidth="1.8" />
      <path d="M72 50 L74 52 M74 50 L72 52" stroke="#141414" strokeWidth="1.8" />
      <path d="M67 57 H73" stroke="#141414" strokeWidth="1.8" />
      <circle
        cx="28"
        cy="108"
        r="9"
        fill="none"
        stroke="#141414"
        strokeWidth="2.5"
        strokeDasharray="4 3"
      />
    </svg>
  )
}

export function BagPage() {
  const navigate = useNavigate()
  const lines = useBagStore((state) => state.lines)
  const removeCoupon = useBagStore((state) => state.removeCoupon)
  const pricing = usePricing()

  const productMap = useMemo(() => new Map(PRODUCTS.map((p) => [p.id, p])), [])
  const resolvedLines = useMemo(
    () =>
      lines
        .map((line) => {
          const product = productMap.get(line.productId)
          return product ? { line, product } : null
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null),
    [lines, productMap],
  )

  const itemWord = pricing.itemCount === 1 ? 'item' : 'items'
  const progressPct = pricing.freeDeliveryProgressPct
  const freeDeliveryUnlocked = pricing.itemCount > 0 && pricing.freeDeliveryGap === 0

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Your Bag ({pricing.itemCount} {itemWord})
        </h1>
        {pricing.itemCount > 0 ? (
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center font-mono text-sm font-medium text-ink underline underline-offset-4 hover:text-ink/75 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            ← Keep shopping
          </Link>
        ) : null}
      </header>

      {pricing.itemCount === 0 ? (
        <section className="flex flex-col items-center gap-4 border-[3px] border-ink bg-cream p-8 text-center shadow-brut sm:p-12">
          <DriedCactusIllustration />
          <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Your bag is drier than the Thar.
          </h2>
          <p className="max-w-md text-base text-ink/80">Go add something prickly.</p>
          <Link to="/" className="mt-2">
            <Button variant="primary">Back to the plants</Button>
          </Link>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          <section aria-label="Bag items" className="flex flex-col gap-4">
            {resolvedLines.map(({ line, product }) => {
              const key = getLineKey(line.productId, line.variant)
              return (
                <BagItemCard
                  key={key}
                  line={line}
                  product={product}
                  lineTotal={pricing.lineTotals[key] ?? 0}
                />
              )
            })}
          </section>

          <aside
            aria-label="Order summary"
            className="flex flex-col gap-5 border-[3px] border-ink bg-cream p-5 shadow-brut lg:sticky lg:top-6"
          >
            <h2 className="font-sans text-xl font-extrabold text-ink">Order Summary</h2>

            <div className="flex flex-col gap-2 border-[3px] border-ink bg-cream p-3">
              <p className="font-mono text-xs font-medium text-ink">
                {freeDeliveryUnlocked
                  ? "✓ You've unlocked free delivery"
                  : `Add ${formatINR(pricing.freeDeliveryGap)} more for free delivery`}
              </p>
              <div
                role="progressbar"
                aria-label="Free delivery progress"
                aria-valuemin={0}
                aria-valuemax={FREE_DELIVERY_THRESHOLD}
                aria-valuenow={Math.min(pricing.subtotal, FREE_DELIVERY_THRESHOLD)}
                className="h-3.5 w-full overflow-hidden border-2 border-ink bg-cream"
              >
                <div
                  className={`h-full transition-[width] duration-200 motion-reduce:transition-none ${
                    freeDeliveryUnlocked ? 'bg-lime' : 'bg-tangerine'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {pricing.totalSavings > 0 ? (
              <div className="border-[3px] border-ink bg-tangerine px-3.5 py-2.5 font-mono text-xs font-medium text-ink shadow-brut-sm">
                You&apos;re saving {formatINR(pricing.totalSavings)} on this order
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-3 border-[3px] border-ink bg-cream p-3">
              {pricing.appliedCoupon ? (
                <>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-xs font-medium uppercase tracking-wide text-ink">
                      {pricing.appliedCoupon.code} applied
                    </span>
                    <span className="font-mono text-xs text-ink/80">
                      Saving −{formatINR(pricing.couponDiscount)}
                    </span>
                  </div>
                  <Button
                    variant="secondary"
                    onClick={removeCoupon}
                    className="px-3 text-xs"
                  >
                    Remove
                  </Button>
                </>
              ) : (
                <>
                  <span className="font-mono text-xs font-medium uppercase tracking-wide text-ink">
                    Have a coupon?
                  </span>
                  <Link
                    to="/coupons"
                    className="inline-flex min-h-[44px] items-center font-mono text-xs font-bold uppercase text-ink underline underline-offset-4 hover:text-ink/75 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                  >
                    Apply coupon →
                  </Link>
                </>
              )}
            </div>

            <PriceBreakdown pricing={pricing} />

            <Button
              variant="primary"
              fullWidth
              disabled={pricing.itemCount === 0}
              onClick={() => navigate('/checkout')}
            >
              Proceed to checkout
            </Button>
          </aside>
        </div>
      )}
    </div>
  )
}
