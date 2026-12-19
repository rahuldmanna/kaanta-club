import type { Category, Product } from '../types'
import { discountPercent } from './format'

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount-desc'
export type CategoryFilter = 'All' | Category

export const CATEGORY_FILTERS: readonly CategoryFilter[] = [
  'All',
  'Cacti',
  'Succulents',
  'Pots',
  'Care',
]

export const SORT_OPTIONS: readonly { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'discount-desc', label: 'Discount: high to low' },
]

export function parseSortParam(value: string | null): SortOption {
  if (
    value === 'featured' ||
    value === 'price-asc' ||
    value === 'price-desc' ||
    value === 'discount-desc'
  ) {
    return value
  }
  return 'featured'
}

export function parseCategoryParam(value: string | null): CategoryFilter {
  if (!value) return 'All'
  const match = CATEGORY_FILTERS.find((cat) => cat.toLowerCase() === value.trim().toLowerCase())
  return match ?? 'All'
}

export function filterProducts(products: Product[], category: CategoryFilter): Product[] {
  if (category === 'All') return [...products]
  return products.filter((product) => product.category === category)
}

export function sortProducts(products: Product[], sort: SortOption): Product[] {
  if (sort === 'featured') return [...products]

  return products
    .map((product, index) => ({ product, index }))
    .sort((a, b) => {
      let diff = 0
      if (sort === 'price-asc') {
        diff = a.product.price - b.product.price
      } else if (sort === 'price-desc') {
        diff = b.product.price - a.product.price
      } else if (sort === 'discount-desc') {
        diff =
          discountPercent(b.product.price, b.product.mrp) -
          discountPercent(a.product.price, a.product.mrp)
      }
      // Explicit index tie-breaker guarantees stable ordering.
      return diff !== 0 ? diff : a.index - b.index
    })
    .map((entry) => entry.product)
}

export function countByCategory(products: Product[]): Record<CategoryFilter, number> {
  const counts: Record<CategoryFilter, number> = {
    All: products.length,
    Cacti: 0,
    Succulents: 0,
    Pots: 0,
    Care: 0,
  }
  for (const product of products) {
    counts[product.category] += 1
  }
  return counts
}
