import type { Coupon } from '../types'

function daysFromNow(days: number): string {
  const date = new Date()
  date.setHours(23, 59, 59, 999)
  date.setDate(date.getDate() + days)
  return date.toISOString()
}

export const COUPONS: Coupon[] = [
  {
    code: 'KAANTA200',
    title: 'Flat ₹200 off',
    description: 'Save ₹200 on orders of ₹1,499 or more.',
    type: 'flat',
    value: 200,
    minOrder: 1499,
    expiresAt: daysFromNow(30),
  },
  {
    code: 'SPIKY15',
    title: '15% off up to ₹300',
    description: 'Take 15% off orders of ₹799 or more (capped at ₹300).',
    type: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 799,
    expiresAt: daysFromNow(14),
  },
  {
    code: 'FIRSTPOT',
    title: 'Flat ₹100 off',
    description: 'Knock ₹100 off your starter haul above ₹499.',
    type: 'flat',
    value: 100,
    minOrder: 499,
    expiresAt: daysFromNow(20),
  },
  {
    code: 'THORN10',
    title: '10% off up to ₹150',
    description: 'Get 10% off orders of ₹299 or more (capped at ₹150).',
    type: 'percent',
    value: 10,
    maxDiscount: 150,
    minOrder: 299,
    expiresAt: daysFromNow(7),
  },
  {
    code: 'MEGAPLANT',
    title: '20% off up to ₹800',
    description: 'Big haul energy: 20% off orders of ₹3,000 or more.',
    type: 'percent',
    value: 20,
    maxDiscount: 800,
    minOrder: 3000,
    expiresAt: daysFromNow(25),
  },
  {
    code: 'WILTED50',
    title: 'Flat ₹50 off',
    description: 'Expired yesterday — left here for coupon history testing.',
    type: 'flat',
    value: 50,
    minOrder: 199,
    expiresAt: daysFromNow(-1),
  },
]
