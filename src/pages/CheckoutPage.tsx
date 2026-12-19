import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AddressSection } from '../components/AddressSection'
import { PaymentSection } from '../components/PaymentSection'
import { PriceBreakdown } from '../components/PriceBreakdown'
import { PRODUCTS } from '../data/products'
import { usePricing } from '../hooks/usePricing'
import { formatINR } from '../lib/format'
import { getLineKey } from '../lib/pricing'
import { useBagStore } from '../store/bagStore'
import { useOrderStore } from '../store/orderStore'
import type { OrderSnapshot } from '../types'

export function CheckoutPage() {
  const navigate = useNavigate()
  const lines = useBagStore((state) => state.lines)
  const clearBag = useBagStore((state) => state.clearBag)
  const setOrder = useOrderStore((state) => state.setOrder)
  const pricing = usePricing()
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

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

  function handleOrderPlaced(order: OrderSnapshot) {
    setOrderPlaced(true)
    setOrder(order)
    clearBag()
    navigate('/success', { replace: true })
  }

  if (!orderPlaced && pricing.itemCount === 0) {
    return <Navigate to="/bag" replace />
  }

  const compactItems = (
    <ul className="flex flex-col gap-2.5 border-b-2 border-ink/15 pb-4">
      {resolvedLines.map(({ line, product }) => {
        const key = getLineKey(line.productId, line.variant)
        return (
          <li key={key} className="flex items-start justify-between gap-3 text-sm">
            <div className="flex flex-col">
              <span className="font-sans font-extrabold leading-snug text-ink">
                {product.name}
              </span>
              <span className="font-mono text-xs text-ink/75">
                {line.variant} × {line.qty}
              </span>
            </div>
            <span className="shrink-0 font-mono text-sm font-medium text-ink">
              {formatINR(pricing.lineTotals[key] ?? 0)}
            </span>
          </li>
        )
      })}
    </ul>
  )

  return (
    <div className="flex flex-col gap-6 pb-28 lg:pb-0">
      <header className="flex flex-col gap-2">
        <Link
          to="/bag"
          className="inline-flex min-h-[44px] w-fit items-center font-mono text-sm font-medium text-ink underline underline-offset-4 hover:text-ink/75 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          ← Back to bag
        </Link>

        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Checkout
          </h1>
          <p className="font-mono text-xs text-ink/80">
            Secure checkout · Demo mode, no real payment
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="flex flex-col gap-6">
          <AddressSection />
          <PaymentSection pricing={pricing} onOrderPlaced={handleOrderPlaced} />
        </div>

        <aside
          aria-label="Order summary"
          className="hidden flex-col gap-4 border-[3px] border-ink bg-cream p-5 shadow-brut lg:sticky lg:top-6 lg:flex"
        >
          <h2 className="font-sans text-xl font-extrabold text-ink">
            Order summary ({pricing.itemCount} {pricing.itemCount === 1 ? 'item' : 'items'})
          </h2>
          {compactItems}
          <PriceBreakdown pricing={pricing} />
        </aside>
      </div>

      {/* Mobile sticky summary bar positioned above the fixed h-10 Footer */}
      <div className="fixed inset-x-0 bottom-10 z-30 border-t-[3px] border-ink bg-cream px-4 py-3 shadow-[0_-4px_0_rgba(20,20,20,0.08)] lg:hidden">
        {detailsOpen ? (
          <div
            id="mobile-checkout-details"
            className="mb-3 max-h-[50vh] overflow-y-auto border-b-2 border-ink/20 pb-4"
          >
            {compactItems}
            <div className="pt-4">
              <PriceBreakdown pricing={pricing} />
            </div>
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink/75">
              Amount payable
            </span>
            <span className="font-mono text-lg font-medium text-ink">
              {formatINR(pricing.payable)}
            </span>
          </div>

          <button
            type="button"
            aria-expanded={detailsOpen}
            aria-controls="mobile-checkout-details"
            onClick={() => setDetailsOpen((open) => !open)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 border-[3px] border-ink bg-cream px-4 font-mono text-xs font-medium uppercase text-ink shadow-brut-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            <span>{detailsOpen ? 'Hide details' : 'View details'}</span>
            <span aria-hidden="true">{detailsOpen ? '▾' : '▴'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
