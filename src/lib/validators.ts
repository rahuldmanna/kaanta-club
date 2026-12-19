import type { OrderAddress } from '../types'

export type AddressErrors = Partial<Record<keyof OrderAddress, string>>

const MOBILE_REGEX = /^[6-9]\d{9}$/
const PINCODE_REGEX = /^\d{6}$/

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
