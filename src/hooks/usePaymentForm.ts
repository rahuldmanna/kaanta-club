import { useEffect, useMemo, useRef, useState } from 'react'
import {
  detectCardBrand,
  formatCardCvv,
  formatCardExpiry,
  formatCardNumber,
  stripDigits,
  validateCard,
  validateUpi,
  type CardErrors,
  type CardFormValues,
  type UpiApp,
} from '../lib/validators'
import type { PaymentMethod } from '../types'

const LAST_METHOD_STORAGE_KEY = 'kaanta-last-payment-method'

const EMPTY_CARD: CardFormValues = {
  number: '',
  expiry: '',
  cvv: '',
  name: '',
}

function isValidMethod(value: string | null): value is PaymentMethod {
  return value === 'upi' || value === 'card' || value === 'netbanking' || value === 'cod'
}

function readLastMethod(): PaymentMethod {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = window.localStorage.getItem(LAST_METHOD_STORAGE_KEY)
      if (isValidMethod(stored)) return stored
    }
  } catch {
    // Ignore storage access errors.
  }
  return 'upi'
}

export function saveLastPaymentMethod(method: PaymentMethod): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LAST_METHOD_STORAGE_KEY, method)
    }
  } catch {
    // Ignore storage access errors.
  }
}

export interface UsePaymentFormOptions {
  codAllowed: boolean
  onCodAutoSwitched?: () => void
}

export function usePaymentForm({ codAllowed, onCodAutoSwitched }: UsePaymentFormOptions) {
  const [rawMethod, setRawMethod] = useState<PaymentMethod>(() => {
    const saved = readLastMethod()
    if (saved === 'cod' && !codAllowed) return 'upi'
    return saved
  })
  const codFallbackNotifiedRef = useRef(false)
  const method: PaymentMethod = rawMethod === 'cod' && !codAllowed ? 'upi' : rawMethod

  const [upiApp, setUpiApp] = useState<UpiApp | null>(null)
  const [upiId, setUpiId] = useState('')
  const [upiTouched, setUpiTouched] = useState(false)
  const [bank, setBank] = useState('')

  // Card data lives strictly in local component state and is never persisted.
  const [card, setCard] = useState<CardFormValues>(EMPTY_CARD)
  const cardRef = useRef<CardFormValues>(EMPTY_CARD)

  useEffect(() => {
    cardRef.current = card
  }, [card])

  const [cardTouched, setCardTouched] = useState<Partial<Record<keyof CardFormValues, boolean>>>({})
  const [submittedOnce, setSubmittedOnce] = useState(false)

  useEffect(() => {
    return () => {
      // Zero out reference on unmount so sensitive fields do not linger.
      cardRef.current = { ...EMPTY_CARD }
    }
  }, [])

  // If COD becomes ineligible because the payable amount rose to >= ₹5,000, persist fallback & notify once.
  useEffect(() => {
    if (rawMethod === 'cod' && !codAllowed) {
      if (!codFallbackNotifiedRef.current) {
        codFallbackNotifiedRef.current = true
        saveLastPaymentMethod('upi')
        onCodAutoSwitched?.()
      }
    } else {
      codFallbackNotifiedRef.current = false
    }
  }, [rawMethod, codAllowed, onCodAutoSwitched])

  const cardBrand = useMemo(() => detectCardBrand(card.number), [card.number])
  const allCardErrors = useMemo(() => validateCard(card), [card])
  const rawUpiError = useMemo(() => validateUpi(upiApp, upiId), [upiApp, upiId])

  const upiError = upiTouched || submittedOnce ? rawUpiError : null

  const cardErrors: CardErrors = {
    number: cardTouched.number || submittedOnce ? allCardErrors.number : undefined,
    expiry: cardTouched.expiry || submittedOnce ? allCardErrors.expiry : undefined,
    cvv: cardTouched.cvv || submittedOnce ? allCardErrors.cvv : undefined,
    name: cardTouched.name || submittedOnce ? allCardErrors.name : undefined,
  }

  const isMethodValid = useMemo(() => {
    if (method === 'upi') return rawUpiError === null
    if (method === 'card') return Object.keys(allCardErrors).length === 0
    if (method === 'netbanking') return bank.trim().length > 0
    return codAllowed
  }, [method, rawUpiError, allCardErrors, bank, codAllowed])

  const validationReason = useMemo(() => {
    if (isMethodValid) return null
    if (method === 'upi') {
      return upiId.trim().length > 0
        ? 'Enter a valid UPI ID'
        : 'Pick a UPI app or enter a valid UPI ID'
    }
    if (method === 'card') return 'Complete all card details'
    if (method === 'netbanking') return 'Select a bank to continue'
    return 'Cash on delivery is available only for orders under ₹5,000.'
  }, [isMethodValid, method, upiId])

  function selectMethod(nextMethod: PaymentMethod) {
    if (nextMethod === 'cod' && !codAllowed) return
    setRawMethod(nextMethod)
    setSubmittedOnce(false)
    saveLastPaymentMethod(nextMethod)
  }

  function setCardField(field: keyof CardFormValues, rawValue: string) {
    let formatted = rawValue
    if (field === 'number') formatted = formatCardNumber(rawValue)
    else if (field === 'expiry') formatted = formatCardExpiry(rawValue)
    else if (field === 'cvv') formatted = formatCardCvv(rawValue)

    setCard((prev) => ({ ...prev, [field]: formatted }))
  }

  function markCardTouched(field: keyof CardFormValues) {
    setCardTouched((prev) => ({ ...prev, [field]: true }))
  }

  function clearCard() {
    setCard({ ...EMPTY_CARD })
    setCardTouched({})
  }

  function validateCurrentMethod(): boolean {
    setSubmittedOnce(true)
    return isMethodValid
  }

  function getPaymentLabel(): string {
    if (method === 'upi') {
      const trimmed = upiId.trim()
      return trimmed ? `UPI · ${trimmed}` : `UPI · ${upiApp ?? 'App'}`
    }
    if (method === 'card') {
      const last4 = stripDigits(card.number).slice(-4)
      return `Card •••• ${last4}${cardBrand ? ` (${cardBrand})` : ''}`
    }
    if (method === 'netbanking') {
      return `Net banking · ${bank}`
    }
    return 'Cash on delivery'
  }

  return {
    method,
    selectMethod,
    upiApp,
    setUpiApp,
    upiId,
    setUpiId,
    setUpiTouched,
    upiError,
    bank,
    setBank,
    card,
    cardBrand,
    cardErrors,
    setCardField,
    markCardTouched,
    clearCard,
    isMethodValid,
    validationReason,
    validateCurrentMethod,
    getPaymentLabel,
  }
}
