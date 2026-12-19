import { useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { ProductCardSkeleton } from '../components/ProductCardSkeleton'
import { VariantPickerDialog } from '../components/VariantPickerDialog'
import { Button, Chip, Sticker } from '../components/ui'
import { useCatalog } from '../hooks/useCatalog'
import {
  CATEGORY_FILTERS,
  SORT_OPTIONS,
  countByCategory,
  filterProducts,
  parseCategoryParam,
  parseSortParam,
  sortProducts,
  type CategoryFilter,
  type SortOption,
} from '../lib/catalog'
import { useBagStore } from '../store/bagStore'
import type { Product } from '../types'

const SKELETON_COUNT = 8

export function ListingPage() {
  const { products, loading } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const addItem = useBagStore((state) => state.addItem)
  const pushNotice = useBagStore((state) => state.pushNotice)

  const [activeProduct, setActiveProduct] = useState<Product | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  const sort = parseSortParam(searchParams.get('sort'))
  const category = parseCategoryParam(searchParams.get('cat'))

  const counts = useMemo(() => countByCategory(products), [products])
  const visibleProducts = useMemo(
    () => sortProducts(filterProducts(products, category), sort),
    [products, category, sort],
  )

  function updateParams(nextSort: SortOption, nextCategory: CategoryFilter) {
    const next = new URLSearchParams()
    if (nextSort !== 'featured') next.set('sort', nextSort)
    if (nextCategory !== 'All') next.set('cat', nextCategory)
    setSearchParams(next, { replace: true })
  }

  function clearFilters() {
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  function handleOpenPicker(product: Product, trigger: HTMLButtonElement) {
    triggerRef.current = trigger
    setActiveProduct(product)
  }

  function handleClosePicker() {
    setActiveProduct(null)
    window.setTimeout(() => {
      triggerRef.current?.focus()
    }, 0)
  }

  function handleConfirmAdd(product: Product, variant: string) {
    addItem(product.id, variant)
    handleClosePicker()
    pushNotice({
      message: 'Added to bag',
      tone: 'success',
      action: {
        label: 'View bag',
        onClick: () => navigate('/bag'),
      },
    })
  }

  const resultLabel = loading
    ? 'Loading plants...'
    : `Showing ${visibleProducts.length} ${visibleProducts.length === 1 ? 'item' : 'items'}${
        category !== 'All' ? ` in ${category}` : ''
      }`

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <section className="flex flex-col items-start gap-3 border-[3px] border-ink bg-tangerine p-6 shadow-brut sm:p-8">
        <Sticker variant="cream" angle="left">
          Zero Drama Greens
        </Sticker>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
          Plants that fight back.
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-ink">
          Spiky cacti, chunky succulents, and quirky pots that survive your busiest weeks — no
          guilt trips, barely any watering.
        </p>
      </section>

      <section
        aria-label="Filter and sort products"
        className="flex flex-col gap-4 border-[3px] border-ink bg-cream p-4 shadow-brut"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter by category">
            {CATEGORY_FILTERS.map((cat) => (
              <Chip
                key={cat}
                selected={category === cat}
                onClick={() => updateParams(sort, cat)}
              >
                {cat} ({counts[cat]})
              </Chip>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="catalog-sort"
              className="font-mono text-xs font-medium uppercase tracking-wide text-ink"
            >
              Sort
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(event) => updateParams(parseSortParam(event.target.value), category)}
              className="min-h-[44px] cursor-pointer border-[3px] border-ink bg-cream px-3 py-2 font-mono text-sm font-medium text-ink shadow-brut-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p
          role="status"
          aria-live="polite"
          className="font-mono text-xs font-medium uppercase tracking-wide text-ink/80"
        >
          {resultLabel}
        </p>
      </section>

      <section aria-label="Products" aria-busy={loading}>
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: SKELETON_COUNT }, (_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="flex flex-col items-start gap-4 border-[3px] border-ink bg-cream p-8 shadow-brut">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink">
              No plants match. Even cacti have standards.
            </h2>
            <p className="font-mono text-sm text-ink/80">
              Try clearing your filters to see the full prickly lineup.
            </p>
            <Button variant="primary" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onAddClick={handleOpenPicker}
              />
            ))}
          </div>
        )}
      </section>

      <VariantPickerDialog
        key={activeProduct?.id ?? 'closed'}
        product={activeProduct}
        onClose={handleClosePicker}
        onConfirm={handleConfirmAdd}
      />
    </div>
  )
}
