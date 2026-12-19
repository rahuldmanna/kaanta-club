import type { OrderAddress } from '../types'

export type AddressErrors = Partial<Record<keyof OrderAddress, string>>
export type CardBrand = 'Visa' | 'Mastercard' | 'RuPay' | null
export type UpiApp = 'Google Pay' | 'PhonePe' | 'Paytm'

export interface CardFormValues {
  number: string
  expiry: string
  cvv: string
  name: string
}

export type CardErrors = Partial<Record<keyof CardFormValues, string>>

const MOBILE_REGEX = /^[6-9]\d{9}$/
const PINCODE_REGEX = /^\d{6}$/
export const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/
const EXPIRY_REGEX = /^(0[1-9]|1[0-2])\/(\d{2})$/

export function validateAddress(address: OrderAddress): AddressErrors {
  const errors: AddressErrors = {}

  if (address.name.trim().length < 2) {
    errors.name = 'Enter the recipient’s full name.'
  }

  const phone = address.phone.trim()
  if (!MOBILE_REGEX.test(phone)) {
    errors.phone = 'Enter a valid 10-digit mobile number starting with 6–9.'
  }

  const pincode = address.pincode.trim()
  if (!PINCODE_REGEX.test(pincode)) {
    errors.pincode = 'Enter a valid 6-digit pincode.'
  }

  if (address.line1.trim().length < 5) {
    errors.line1 = 'Enter your house/flat number and street.'
  }

  if (address.city.trim().length < 2) {
    errors.city = 'Enter a valid city.'
  }

  if (address.state.trim().length < 2) {
    errors.state = 'Enter a valid state.'
  }

  return errors
}

export function stripDigits(value: string): string {
  return value.replace(/\D/g, '')
}

export function formatCardNumber(value: string): string {
  const digits = stripDigits(value).slice(0, 16)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}

export function formatCardExpiry(value: string): string {
  const digits = stripDigits(value).slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function formatCardCvv(value: string): string {
  return stripDigits(value).slice(0, 3)
}

export function luhnCheck(value: string): boolean {
  const digits = stripDigits(value)
  if (digits.length < 13 || digits.length > 19) return false

  let sum = 0
  let shouldDouble = false

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i])
    if (shouldDouble) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    shouldDouble = !shouldDouble
  }

  return sum % 10 === 0
}

export function detectCardBrand(value: string): CardBrand {
  const digits = stripDigits(value)
  if (!digits) return null

  if (digits.startsWith('4')) return 'Visa'

  const firstTwo = Number(digits.slice(0, 2))
  const firstFour = Number(digits.slice(0, 4))
  if (
    (digits.length >= 2 && firstTwo >= 51 && firstTwo <= 55) ||
    (digits.length >= 4 && firstFour >= 2221 && firstFour <= 2720)
  ) {
    return 'Mastercard'
  }

  if (
    digits.startsWith('60') ||
    digits.startsWith('65') ||
    digits.startsWith('81') ||
    digits.startsWith('82') ||
    digits.startsWith('508')
  ) {
    return 'RuPay'
  }

  return null
}

export function validateUpi(upiApp: UpiApp | null, upiId: string): string | null {
  const trimmed = upiId.trim()
  if (trimmed.length > 0) {
    return UPI_REGEX.test(trimmed) ? null : 'That UPI ID has thorns. Try name@bank.'
  }
  if (upiApp) return null
  return 'Choose a UPI app or enter a valid UPI ID.'
}

export function validateCardNumber(value: string): string | null {
  const digits = stripDigits(value)
  if (digits.length === 0) return 'Enter your 16-digit card number.'
  if (digits.length !== 16) return 'Enter all 16 digits of your card number.'
  if (!luhnCheck(digits)) return 'Check your card number and try again.'
  return null
}

export function validateCardExpiry(value: string, now: Date = new Date()): string | null {
  const trimmed = value.trim()
  if (!trimmed) return 'Enter the expiry date as MM/YY.'

  const match = EXPIRY_REGEX.exec(trimmed)
  if (!match) return 'Enter a valid month (01–12) and year as MM/YY.'

  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'This card has expired.'
  }

  return null
}

export function validateCardCvv(value: string): string | null {
  if (!/^\d{3}$/.test(value.trim())) {
    return 'Enter the 3-digit CVV.'
  }
  return null
}

export function validateCardName(value: string): string | null {
  if (value.trim().length < 2) {
    return 'Enter the name printed on the card.'
  }
  return null
}

export function validateCard(card: CardFormValues, now: Date = new Date()): CardErrors {
  const errors: CardErrors = {}
  const numberError = validateCardNumber(card.number)
  const expiryError = validateCardExpiry(card.expiry, now)
  const cvvError = validateCardCvv(card.cvv)
  const nameError = validateCardName(card.name)

  if (numberError) errors.number = numberError
  if (expiryError) errors.expiry = expiryError
  if (cvvError) errors.cvv = cvvError
  if (nameError) errors.name = nameError

  return errors
}
