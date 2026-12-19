import { describe, expect, it } from 'vitest'
import {
  detectCardBrand,
  formatCardCvv,
  formatCardExpiry,
  formatCardNumber,
  luhnCheck,
  validateCard,
  validateCardExpiry,
  validateUpi,
} from './validators'

describe('UPI validation', () => {
  it('accepts a selected UPI app when ID is blank', () => {
    expect(validateUpi('Google Pay', '')).toBeNull()
    expect(validateUpi('PhonePe', '   ')).toBeNull()
  })

  it('requires an app or a valid UPI ID', () => {
    expect(validateUpi(null, '')).toBe('Choose a UPI app or enter a valid UPI ID.')
    expect(validateUpi(null, 'rahul@okaxis')).toBeNull()
    expect(validateUpi('Paytm', 'invalid-id')).toBe('That UPI ID has thorns. Try name@bank.')
    expect(validateUpi(null, 'a@b')).toBe('That UPI ID has thorns. Try name@bank.')
  })
})

describe('Card formatting and brand detection', () => {
  it('groups card numbers in fours and strips non-digits up to 16 digits', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('4111-1111 abcd 1111 1111 9999')).toBe('4111 1111 1111 1111')
  })

  it('formats expiry as MM/YY and CVV to 3 digits', () => {
    expect(formatCardExpiry('1229')).toBe('12/29')
    expect(formatCardExpiry('08')).toBe('08')
    expect(formatCardCvv('12ab34')).toBe('123')
  })

  it('detects Visa, Mastercard, and RuPay brands', () => {
    expect(detectCardBrand('4111 1111')).toBe('Visa')
    expect(detectCardBrand('5100 1234')).toBe('Mastercard')
    expect(detectCardBrand('5599 1234')).toBe('Mastercard')
    expect(detectCardBrand('2221 1234')).toBe('Mastercard')
    expect(detectCardBrand('2720 1234')).toBe('Mastercard')
    expect(detectCardBrand('6061 1234')).toBe('RuPay')
    expect(detectCardBrand('6521 1234')).toBe('RuPay')
    expect(detectCardBrand('8111 1234')).toBe('RuPay')
    expect(detectCardBrand('8211 1234')).toBe('RuPay')
    expect(detectCardBrand('5085 1234')).toBe('RuPay')
    expect(detectCardBrand('3782 1234')).toBeNull()
  })
})

describe('Luhn and card validation', () => {
  it('validates card numbers with Luhn check', () => {
    expect(luhnCheck('4111 1111 1111 1111')).toBe(true)
    expect(luhnCheck('4111 1111 1111 1112')).toBe(false)
    expect(luhnCheck('1234')).toBe(false)
  })

  it('validates expiry month range and past dates', () => {
    const now = new Date('2026-12-20T12:00:00.000Z')
    expect(validateCardExpiry('12/26', now)).toBeNull()
    expect(validateCardExpiry('01/27', now)).toBeNull()
    expect(validateCardExpiry('11/26', now)).toBe('This card has expired.')
    expect(validateCardExpiry('00/28', now)).toBe('Enter a valid month (01–12) and year as MM/YY.')
    expect(validateCardExpiry('13/28', now)).toBe('Enter a valid month (01–12) and year as MM/YY.')
  })

  it('validates full card form values', () => {
    const now = new Date('2026-12-20T12:00:00.000Z')
    expect(
      validateCard(
        {
          number: '4111 1111 1111 1111',
          expiry: '08/29',
          cvv: '123',
          name: 'Rahul Dev Manna',
        },
        now,
      ),
    ).toEqual({})

    const invalid = validateCard(
      { number: '4111 1111 1111 1112', expiry: '10/20', cvv: '12', name: 'A' },
      now,
    )
    expect(invalid.number).toBeDefined()
    expect(invalid.expiry).toBeDefined()
    expect(invalid.cvv).toBeDefined()
    expect(invalid.name).toBeDefined()
  })
})
