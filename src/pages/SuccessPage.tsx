import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { BloomingCactus } from '../components/BloomingCactus'
import { Button, Sticker } from '../components/ui'
import { PRODUCTS } from '../data/products'
import { formatDate, formatDateTime, formatINR } from '../lib/format'
import { computePricing, getLineKey } from '../lib/pricing'
import { useBagStore } from '../store/bagStore'
import { useOrderStore } from '../store/orderStore'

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

export function SuccessPage() {
  const navigate = useNavigate()
  const lastOrder = useOrderStore((state) => state.lastOrder)
  const clearBag = useBagStore((state) => state.clearBag)
  const [copied, setCopied] = useState(false)
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})
  const timerRef = useRef<number | null>(null)

  const productMap = useMemo(() => new Map(PRODUCTS.map((p) => [p.id, p])), [])
  const orderLineTotals = useMemo(
    () => (lastOrder ? computePricing(lastOrder.lines, PRODUCTS, null).lineTotals : {}),
    [lastOrder],
  )

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  if (!lastOrder) {
    return <Navigate to="/" replace />
  }

  const order = lastOrder
  const isFreeDelivery = order.pricing.itemCount > 0 && order.pricing.deliveryFee === 0

  async function handleCopyId() {
    const ok = await copyText(order.id)
    if (!ok) return
    setCopied(true)
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 2000)
  }

  function handleContinueShopping() {
    clearBag()
    navigate('/')
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <section className="flex flex-col items-center gap-4 border-[3px] border-ink bg-cream p-6 text-center shadow-brut sm:p-8">
        <BloomingCactus />
        <Sticker variant="lime" angle="flat">
          Order Confirmed
        </Sticker>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Order placed. Your cactus is on its way.
        </h1>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <span className="border-[3px] border-dashed border-ink bg-cream px-3.5 py-2 font-mono text-sm font-medium tracking-wider text-ink">
            {order.id}
          </span>
          <button
            type="button"
            onClick={handleCopyId}
            aria-label={`Copy order ID ${order.id}`}
            className="inline-flex min-h-[44px] cursor-pointer items-center border-[3px] border-ink bg-cream px-3.5 font-mono text-xs font-medium uppercase text-ink shadow-brut-sm hover:bg-lime focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            {copied ? '✓ Copied' : 'Copy ID'}
          </button>
        </div>
      </section>

      <section
        aria-label="Order details"
        className="grid grid-cols-1 gap-4 border-[3px] border-ink bg-cream p-5 shadow-brut sm:grid-cols-2 sm:p-6"
      >
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wide text-ink/75">
            Amount paid
          </span>
          <span className="font-mono text-lg font-medium text-ink">
            {formatINR(order.pricing.payable)}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wide text-ink/75">
            Payment method
          </span>
          <span className="font-mono text-sm font-medium text-ink">{order.paymentLabel}</span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wide text-ink/75">
            Ordered on
          </span>
          <span className="font-mono text-sm text-ink">{formatDateTime(order.placedAt)}</span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wide text-ink/75">
            Estimated delivery
          </span>
          <span className="font-mono text-sm font-medium text-ink">
            {formatDate(order.estimatedDelivery)}
          </span>
        </div>

        <div className="border-t-2 border-ink/15 pt-4 sm:col-span-2">
          <span className="font-mono text-xs uppercase tracking-wide text-ink/75">
            Delivery address
          </span>
          <p className="mt-1 font-sans text-base font-extrabold text-ink">{order.address.name}</p>
          <p className="text-sm text-ink/90">
            {order.address.line1}, {order.address.city}, {order.address.state} –{' '}
            <span className="font-mono">{order.address.pincode}</span>
          </p>
          <p className="mt-0.5 font-mono text-xs text-ink/80">Mobile: {order.address.phone}</p>
        </div>
      </section>

      <section
        aria-labelledby="items-summary-heading"
        className="flex flex-col gap-5 border-[3px] border-ink bg-cream p-5 shadow-brut sm:p-6"
      >
        <h2 id="items-summary-heading" className="font-sans text-xl font-extrabold text-ink">
          Items summary ({order.pricing.itemCount}{' '}
          {order.pricing.itemCount === 1 ? 'item' : 'items'})
        </h2>

        <ul className="flex flex-col gap-4 border-b-2 border-ink/15 pb-5">
          {order.lines.map((line) => {
            const product = productMap.get(line.productId)
            if (!product) return null
            const lineKey = getLineKey(line.productId, line.variant)
            const imgFailed = failedImages[lineKey]

            return (
              <li key={lineKey} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="h-16 w-16 shrink-0 overflow-hidden border-[3px] border-ink bg-cream">
                    {imgFailed ? (
                      <div className="flex h-full w-full items-center justify-center bg-tangerine/20 text-xl">
                        <span aria-hidden="true">🌵</span>
                      </div>
                    ) : (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [lineKey]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex flex-col">
                    <span className="font-sans text-base font-extrabold leading-snug text-ink">
                      {product.name}
                    </span>
                    <span className="font-mono text-xs text-ink/75">
                      {line.variant} × {line.qty}
                    </span>
                  </div>
                </div>

                <span className="shrink-0 font-mono text-sm font-medium text-ink">
                  {formatINR(orderLineTotals[lineKey] ?? 0)}
                </span>
              </li>
            )
          })}
        </ul>

        <dl className="flex flex-col gap-2.5 text-sm text-ink">
          <div className="flex items-center justify-between gap-4">
            <dt>Total MRP</dt>
            <dd className="font-mono font-medium">{formatINR(order.pricing.totalMRP)}</dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt>Discount on MRP</dt>
            <dd className="font-mono font-medium">
              −{formatINR(order.pricing.productDiscount)}
            </dd>
          </div>

          {order.couponCode ? (
            <div className="flex items-center justify-between gap-4">
              <dt>Coupon discount ({order.couponCode})</dt>
              <dd className="font-mono font-medium">
                −{formatINR(order.pricing.couponDiscount)}
              </dd>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-4">
            <dt>Delivery</dt>
            <dd className="font-mono font-medium">
              {isFreeDelivery ? (
                <span className="inline-block border-2 border-ink bg-lime px-2 py-0.5 text-xs font-medium uppercase leading-none text-ink">
                  FREE
                </span>
              ) : (
                formatINR(order.pricing.deliveryFee)
              )}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 border-t-[3px] border-ink pt-3 text-base font-extrabold">
            <dt>Amount paid</dt>
            <dd className="font-mono text-lg font-medium">{formatINR(order.pricing.payable)}</dd>
          </div>
        </dl>
      </section>

      <div className="flex justify-center">
        <Button variant="primary" onClick={handleContinueShopping}>
          Continue shopping
        </Button>
      </div>
    </div>
  )
}
