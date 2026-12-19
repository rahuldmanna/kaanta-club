import { useState } from 'react'
import { discountPercent, formatINR } from '../lib/format'
import type { Product } from '../types'
import { Button, Sticker } from './ui'

export interface ProductCardProps {
  product: Product
  index: number
  onAddClick?: (product: Product, trigger: HTMLButtonElement) => void
}

export function ProductCard({ product, index, onAddClick }: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const discount = discountPercent(product.price, product.mrp)
  const tiltClass = index % 2 === 0 ? '-rotate-1' : 'rotate-1'

  return (
    <article
      tabIndex={0}
      className={[
        'group flex flex-col border-[3px] border-ink bg-cream text-ink shadow-brut transition-transform duration-150',
        tiltClass,
        'hover:rotate-0 focus-within:rotate-0',
        'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
        'motion-reduce:rotate-0 motion-reduce:transition-none',
      ].join(' ')}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden border-b-[3px] border-ink bg-cream">
        {imgFailed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-tangerine/20 p-4 text-center">
            <span className="text-4xl" aria-hidden="true">
              🌵
            </span>
            <span className="font-mono text-xs font-medium uppercase tracking-wider text-ink/80">
              {product.brand}
            </span>
            <span className="font-sans text-sm font-extrabold text-ink">{product.name}</span>
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.name}
            loading={index < 4 ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        )}

        {discount > 0 ? (
          <Sticker
            variant="pink"
            angle={index % 2 === 0 ? 'left' : 'right'}
            className="absolute top-3 left-3 z-10"
          >
            -{discount}%
          </Sticker>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-ink/75">
            {product.brand}
          </span>
          <h2 className="font-sans text-lg font-extrabold leading-snug text-ink">
            {product.name}
          </h2>
        </div>

        <div className="mt-auto flex items-baseline gap-2 font-mono">
          <span className="text-lg font-medium text-ink">{formatINR(product.price)}</span>
          {product.mrp > product.price ? (
            <span className="text-sm text-ink/60 line-through">{formatINR(product.mrp)}</span>
          ) : null}
        </div>

        <Button
          variant="primary"
          fullWidth
          onClick={(event) => onAddClick?.(product, event.currentTarget)}
          aria-label={`Add ${product.name} to bag`}
        >
          Add to bag
        </Button>
      </div>
    </article>
  )
}
