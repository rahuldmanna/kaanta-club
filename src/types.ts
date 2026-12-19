export type Category = 'Cacti' | 'Succulents' | 'Pots' | 'Care'

export interface Product {
  id: string
  slug: string
  name: string
  brand: string
  category: Category
  price: number
  mrp: number
  image: string
  variantLabel: string
  variants: string[]
}

export interface BagLine {
  productId: string
  variant: string
  qty: number
}

export type CouponType = 'flat' | 'percent'

export interface Coupon {
  code: string
  title: string
  description: string
  type: CouponType
  value: number
  maxDiscount?: number
  minOrder: number
  expiresAt: string
}
