import { useEffect, useState } from 'react'
import { PRODUCTS } from '../data/products'
import type { Product } from '../types'

const SIMULATED_DELAY_MS = 700
let hasLoadedOnce = false

export interface CatalogState {
  products: Product[]
  loading: boolean
}

export function useCatalog(): CatalogState {
  const [products, setProducts] = useState<Product[]>(hasLoadedOnce ? PRODUCTS : [])
  const [loading, setLoading] = useState(!hasLoadedOnce)

  useEffect(() => {
    if (hasLoadedOnce) return

    const timer = window.setTimeout(() => {
      hasLoadedOnce = true
      setProducts(PRODUCTS)
      setLoading(false)
    }, SIMULATED_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [])

  return { products, loading }
}
