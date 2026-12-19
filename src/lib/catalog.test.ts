import { describe, expect, it } from 'vitest'
import type { Product } from '../types'
import {
  countByCategory,
  filterProducts,
  parseCategoryParam,
  parseSortParam,
  sortProducts,
} from './catalog'

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: '1',
    slug: 'one',
    name: 'First Cactus',
    brand: 'A',
    category: 'Cacti',
    price: 500,
    mrp: 1000, // 50% off
    image: '/products/one.jpg',
    variantLabel: 'Pot colour',
    variants: ['Terracotta'],
  },
  {
    id: '2',
    slug: 'two',
    name: 'Second Succulent',
    brand: 'B',
    category: 'Succulents',
    price: 300,
    mrp: 400, // 25% off
    image: '/products/two.jpg',
    variantLabel: 'Pot colour',
    variants: ['Mint'],
  },
  {
    id: '3',
    slug: 'three',
    name: 'Third Cactus (Tie Price & Discount)',
    brand: 'C',
    category: 'Cacti',
    price: 500,
    mrp: 1000, // 50% off
    image: '/products/three.jpg',
    variantLabel: 'Pot colour',
    variants: ['Black'],
  },
  {
    id: '4',
    slug: 'four',
    name: 'Fourth Pot',
    brand: 'D',
    category: 'Pots',
    price: 1200,
    mrp: 1500, // 20% off
    image: '/products/four.jpg',
    variantLabel: 'Pot colour',
    variants: ['Cream'],
  },
]

describe('filterProducts', () => {
  it('returns all products for All', () => {
    const result = filterProducts(SAMPLE_PRODUCTS, 'All')
    expect(result).toHaveLength(4)
    expect(result).not.toBe(SAMPLE_PRODUCTS)
  })

  it('filters to a single category', () => {
    const result = filterProducts(SAMPLE_PRODUCTS, 'Cacti')
    expect(result.map((p) => p.id)).toEqual(['1', '3'])
  })

  it('returns empty array when no product matches category', () => {
    expect(filterProducts(SAMPLE_PRODUCTS, 'Care')).toEqual([])
  })
})

describe('sortProducts', () => {
  it('preserves original order for featured without mutating input', () => {
    const result = sortProducts(SAMPLE_PRODUCTS, 'featured')
    expect(result.map((p) => p.id)).toEqual(['1', '2', '3', '4'])
    expect(result).not.toBe(SAMPLE_PRODUCTS)
  })

  it('sorts stably by price ascending', () => {
    const result = sortProducts(SAMPLE_PRODUCTS, 'price-asc')
    expect(result.map((p) => p.id)).toEqual(['2', '1', '3', '4'])
  })

  it('sorts stably by price descending', () => {
    const result = sortProducts(SAMPLE_PRODUCTS, 'price-desc')
    expect(result.map((p) => p.id)).toEqual(['4', '1', '3', '2'])
  })

  it('sorts stably by discount descending', () => {
    const result = sortProducts(SAMPLE_PRODUCTS, 'discount-desc')
    expect(result.map((p) => p.id)).toEqual(['1', '3', '2', '4'])
  })
})

describe('countByCategory and param parsers', () => {
  it('counts products per category accurately', () => {
    expect(countByCategory(SAMPLE_PRODUCTS)).toEqual({
      All: 4,
      Cacti: 2,
      Succulents: 1,
      Pots: 1,
      Care: 0,
    })
  })

  it('parses sort and category params safely', () => {
    expect(parseSortParam('price-asc')).toBe('price-asc')
    expect(parseSortParam('invalid')).toBe('featured')
    expect(parseSortParam(null)).toBe('featured')

    expect(parseCategoryParam('cacti')).toBe('Cacti')
    expect(parseCategoryParam('Pots')).toBe('Pots')
    expect(parseCategoryParam('unknown')).toBe('All')
    expect(parseCategoryParam(null)).toBe('All')
  })
})
