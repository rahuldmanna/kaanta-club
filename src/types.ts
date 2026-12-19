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

export type NoticeTone = 'info' | 'success' | 'warning' | 'error'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastNotice {
  id: string
  message: string
  tone?: NoticeTone
  action?: ToastAction
  durationMs?: number
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'

export interface OrderAddress {
  name: string
  phone: string
  line1: string
  city: string
  state: string
  pincode: string
}

export interface SavedAddress extends OrderAddress {
  id: string
  label?: string
}

export interface OrderPricingSnapshot {
  itemCount: number
  totalMRP: number
  subtotal: number
  productDiscount: number
  couponDiscount: number
  deliveryFee: number
  payable: number
  totalSavings: number
}

export interface OrderSnapshot {
  id: string
  placedAt: string
  estimatedDelivery: string
  lines: BagLine[]
  couponCode: string | null
  pricing: OrderPricingSnapshot
  paymentMethod: PaymentMethod
  paymentLabel: string
  address: OrderAddress
}
