import { useId, useState } from 'react'
import { formatINR } from '../lib/format'
import { MAX_QTY, MIN_QTY, useBagStore } from '../store/bagStore'
import type { BagLine, Product } from '../types'
import { Button } from './ui'

export interface BagItemCardProps {
  line: BagLine
  product: Product
}

export function BagItemCard({ line, product }: BagItemCardProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const variantSelectId = useId()
  const setQty = useBagStore((state) => state.setQty)
  const removeItem = useBagStore((state) => state.removeItem)
  const undoRemove = useBagStore((state) => state.undoRemove)
  const changeVariant = useBagStore((state) => state.changeVariant)
  const pushNotice = useBagStore((state) => state.pushNotice)

  const lineTotal = Math.round(product.price) * Math.round(line.qty)

  function handleVariantChange(newVariant: string) {
    if (newVariant === line.variant) return
    const willMerge = useBagStore
      .getState()
      .lines.some((item) => item.productId === line.productId && item.variant === newVariant)

    changeVariant(line.productId, line.variant, newVariant)

    if (willMerge) {
      pushNotice({
        message: 'Merged with the existing line',
        tone: 'info',
      })
    }
  }

  function handleRemove() {
    removeItem(line.productId, line.variant)
    pushNotice({
      message: `Removed ${product.name}`,
      tone: 'info',
      durationMs: 6000,
      action: {
        label: 'Undo',
        onClick: () => undoRemove(),
      },
    })
  }

  return (
    <article className="flex flex-col gap-4 border-[3px] border-ink bg-cream p-4 shadow-brut sm:flex-row sm:items-start sm:gap-5">
      <div className="h-24 w-24 shrink-0 overflow-hidden border-[3px] border-ink bg-cream sm:h-28 sm:w-28">
        {imgFailed ? (
          <div className="flex h-full w-full items-center justify-center bg-tangerine/20 text-3xl">
            <span aria-hidden="true">🌵</span>
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-xs font-medium uppercase tracking-wider text-ink/75">
              {product.brand}
            </span>
            <h2 className="font-sans text-lg font-extrabold leading-snug text-ink">
              {product.name}
            </h2>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <label
                htmlFor={variantSelectId}
                className="font-mono text-xs font-medium uppercase tracking-wide text-ink/80"
              >
                {product.variantLabel}
              </label>
              <select
                id={variantSelectId}
                value={line.variant}
                onChange={(event) => handleVariantChange(event.target.value)}
                className="min-h-[44px] cursor-pointer border-2 border-ink bg-cream px-2.5 py-1 font-mono text-xs font-medium text-ink focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
              >
                {product.variants.map((variant) => (
                  <option key={variant} value={variant}>
                    {variant}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-baseline gap-2 font-mono sm:flex-col sm:items-end sm:gap-0.5">
            <span className="text-base font-medium text-ink">{formatINR(product.price)}</span>
            {product.mrp > product.price ? (
              <span className="text-xs text-ink/60 line-through">{formatINR(product.mrp)}</span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/20 pt-3">
          <div className="inline-flex items-center border-[3px] border-ink bg-cream shadow-brut-sm">
            <button
              type="button"
              disabled={line.qty <= MIN_QTY}
              aria-label={`Decrease quantity of ${product.name}`}
              onClick={() => setQty(line.productId, line.variant, line.qty - 1)}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-r-[3px] border-ink bg-cream font-mono text-lg font-bold text-ink hover:bg-lime focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-cream"
            >
              −
            </button>
            <span
              aria-live="polite"
              className="inline-flex min-w-[44px] items-center justify-center px-2 font-mono text-sm font-medium text-ink"
            >
              {line.qty}
            </span>
            <button
              type="button"
              disabled={line.qty >= MAX_QTY}
              aria-label={`Increase quantity of ${product.name}`}
              onClick={() => setQty(line.productId, line.variant, line.qty + 1)}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-l-[3px] border-ink bg-cream font-mono text-lg font-bold text-ink hover:bg-lime focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-cream"
            >
              +
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right font-mono">
              <span className="block text-[10px] uppercase tracking-wide text-ink/70">
                Line total
              </span>
              <span className="text-base font-medium text-ink">{formatINR(lineTotal)}</span>
            </div>

            <Button
              variant="secondary"
              onClick={handleRemove}
              aria-label={`Remove ${product.name} (${line.variant})`}
              className="px-3.5 text-sm"
            >
              Remove
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
