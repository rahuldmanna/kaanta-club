import { useEffect, useMemo, useRef, useState } from 'react'
import {
  detectCardBrand,
  formatCardCvv,
  formatCardExpiry,
  formatCardNumber,
  validateCard,
  validateUpi,
  type CardErrors,
  type CardFormValues,
  type UpiApp,
} from '../lib/validators'
import type { PaymentMethod } from '../types'

const EMPTY_CARD: CardFormValues = {
  number: '',
  expiry: '',
  cvv: '',
  name: '',
}

export function usePaymentForm() {
  const [method, setMethod] = useState<PaymentMethod>('upi')
  const [upiApp, setUpiApp] = useState<UpiApp | null>(null)
  const [upiId, setUpiId] = useState('')
  const [upiTouched, setUpiTouched] = useState(false)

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

  function selectMethod(nextMethod: PaymentMethod) {
    setMethod(nextMethod)
    setSubmittedOnce(false)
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
    if (method === 'upi') return rawUpiError === null
    if (method === 'card') return Object.keys(allCardErrors).length === 0
    return true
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
    card,
    cardBrand,
    cardErrors,
    setCardField,
    markCardTouched,
    clearCard,
    validateCurrentMethod,
  }
}
