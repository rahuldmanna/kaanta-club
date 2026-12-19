import { ProductCard } from '../components/ProductCard'
import { ProductCardSkeleton } from '../components/ProductCardSkeleton'
import { Sticker } from '../components/ui'
import { useCatalog } from '../hooks/useCatalog'

const SKELETON_COUNT = 8

export function ListingPage() {
  const { products, loading } = useCatalog()

  return (
    <div className="flex flex-col gap-8">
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

      <section aria-label="Products" aria-busy={loading}>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {loading
            ? Array.from({ length: SKELETON_COUNT }, (_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))
            : products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
        </div>
      </section>
    </div>
  )
}
