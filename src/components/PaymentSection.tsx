import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { saveLastPaymentMethod, usePaymentForm } from '../hooks/usePaymentForm'
import { formatINR } from '../lib/format'
import { isCodAllowed, type PricingSummary } from '../lib/pricing'
import type { UpiApp } from '../lib/validators'
import { useAddressStore } from '../store/addressStore'
import { useBagStore } from '../store/bagStore'
import type { OrderSnapshot, PaymentMethod } from '../types'
import { Button, Chip, Input } from './ui'

const SIMULATED_PAYMENT_MS = 2000

const UPI_APPS: readonly UpiApp[] = ['Google Pay', 'PhonePe', 'Paytm']

const POPULAR_BANKS: readonly string[] = [
  'SBI',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak',
  'PNB',
]

const OTHER_BANKS: readonly string[] = [
  'Bank of Baroda',
  'Canara Bank',
  'Union Bank of India',
  'Indian Bank',
  'Bank of India',
  'Central Bank of India',
  'Indian Overseas Bank',
  'UCO Bank',
  'Bank of Maharashtra',
  'Punjab & Sind Bank',
  'Federal Bank',
  'IndusInd Bank',
  'Yes Bank',
  'IDFC FIRST Bank',
  'RBL Bank',
  'Bandhan Bank',
  'South Indian Bank',
  'Karur Vysya Bank',
  'City Union Bank',
  'Jammu & Kashmir Bank',
]

const PAYMENT_METHODS: readonly { value: PaymentMethod; label: string; desc: string }[] = [
  { value: 'upi', label: 'UPI', desc: 'Google Pay, PhonePe, Paytm or UPI ID' },
  { value: 'card', label: 'Card', desc: 'Visa, Mastercard or RuPay' },
  { value: 'netbanking', label: 'Net banking', desc: 'Major Indian banks' },
  { value: 'cod', label: 'Cash on delivery', desc: 'Pay when your plants arrive' },
]

function generateOrderId(): string {
  const randomDigits = Math.floor(10000000 + Math.random() * 90000000)
  return `KC${randomDigits}`
}

export interface PaymentSectionProps {
  pricing: PricingSummary
  onOrderPlaced: (order: OrderSnapshot) => void
}

export function PaymentSection({ pricing, onOrderPlaced }: PaymentSectionProps) {
  const lines = useBagStore((state) => state.lines)
  const pushNotice = useBagStore((state) => state.pushNotice)
  const addresses = useAddressStore((state) => state.addresses)
  const selectedAddressId = useAddressStore((state) => state.selectedId)

  const codAllowed = isCodAllowed(pricing.payable)

  const handleCodAutoSwitched = useCallback(() => {
    pushNotice({
      message: 'Switched to UPI: Cash on delivery is available only for orders under ₹5,000.',
      tone: 'warning',
    })
  }, [pushNotice])

  const payment = usePaymentForm({
    codAllowed,
    onCodAutoSwitched: handleCodAutoSwitched,
  })

  const [processing, setProcessing] = useState(false)
  const [paymentFailure, setPaymentFailure] = useState<string | null>(null)
  const submittingRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const selectedAddress =
    addresses.find((addr) => addr.id === selectedAddressId) ?? addresses[0] ?? null

  function runPayment() {
    if (submittingRef.current || processing) return
    if (!payment.validateCurrentMethod()) return
    if (!selectedAddress) {
      pushNotice({ message: 'Please add a delivery address first.', tone: 'warning' })
      return
    }

    submittingRef.current = true
    setProcessing(true)
    setPaymentFailure(null)

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      const shouldFail =
        payment.method === 'upi' && payment.upiId.trim().toLowerCase() === 'fail@upi'

      if (shouldFail) {
        submittingRef.current = false
        setProcessing(false)
        setPaymentFailure("Payment didn't take root. No money was taken. Try again?")
        return
      }

      saveLastPaymentMethod(payment.method)

      const now = new Date()
      const eta = new Date(now)
      eta.setDate(eta.getDate() + 4)

      const order: OrderSnapshot = {
        id: generateOrderId(),
        placedAt: now.toISOString(),
        estimatedDelivery: eta.toISOString(),
        lines: lines.map((line) => ({ ...line })),
        couponCode: pricing.appliedCoupon?.code ?? null,
        pricing: {
          itemCount: pricing.itemCount,
          totalMRP: pricing.totalMRP,
          subtotal: pricing.subtotal,
          productDiscount: pricing.productDiscount,
          couponDiscount: pricing.couponDiscount,
          deliveryFee: pricing.deliveryFee,
          payable: pricing.payable,
          totalSavings: pricing.totalSavings,
        },
        paymentMethod: payment.method,
        paymentLabel: payment.getPaymentLabel(),
        address: {
          name: selectedAddress.name,
          phone: selectedAddress.phone,
          line1: selectedAddress.line1,
          city: selectedAddress.city,
          state: selectedAddress.state,
          pincode: selectedAddress.pincode,
        },
      }

      payment.clearCard()
      submittingRef.current = false
      setProcessing(false)
      onOrderPlaced(order)
    }, SIMULATED_PAYMENT_MS)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    runPayment()
  }

  const payButtonLabel =
    payment.method === 'cod'
      ? `Place order · ${formatINR(pricing.payable)}`
      : `Pay ${formatINR(pricing.payable)}`

  const otherBankValue = OTHER_BANKS.includes(payment.bank) ? payment.bank : ''

  return (
    <section
      aria-labelledby="payment-section-heading"
      className="flex flex-col gap-5 border-[3px] border-ink bg-cream p-5 shadow-brut sm:p-6"
    >
      <h2 id="payment-section-heading" className="font-sans text-xl font-extrabold text-ink">
        2. Payment
      </h2>

      {paymentFailure ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 border-[3px] border-ink bg-error p-4 text-ink shadow-brut-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="font-mono text-sm font-medium">
            <span aria-hidden="true">⚠ </span>
            {paymentFailure}
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={runPayment}
            className="shrink-0 px-4 text-sm"
          >
            Retry
          </Button>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate>
        <fieldset disabled={processing} className="flex flex-col gap-5 border-0 p-0">
          <div role="radiogroup" aria-label="Payment method" className="flex flex-col gap-2.5">
            <span className="font-mono text-xs font-medium uppercase tracking-wide text-ink/80">
              Choose a payment method
            </span>

            {PAYMENT_METHODS.map((option) => {
              const isDisabledCod = option.value === 'cod' && !codAllowed
              const selected = payment.method === option.value && !isDisabledCod
              return (
                <label
                  key={option.value}
                  className={[
                    'flex min-h-[44px] items-start gap-3 border-[3px] border-ink p-3.5 transition-colors',
                    isDisabledCod
                      ? 'cursor-not-allowed bg-ink/5 opacity-70'
                      : 'cursor-pointer',
                    selected ? 'bg-lime/40 shadow-brut-sm' : !isDisabledCod ? 'bg-cream' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value={option.value}
                    checked={selected}
                    disabled={isDisabledCod}
                    onChange={() => {
                      payment.selectMethod(option.value)
                      setPaymentFailure(null)
                    }}
                    className="mt-1 h-4 w-4 accent-ink focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                  />
                  <span className="flex flex-col gap-0.5">
                    <span className="font-sans text-base font-extrabold leading-tight text-ink">
                      {option.label}
                    </span>
                    <span className="font-mono text-xs text-ink/75">
                      {isDisabledCod
                        ? 'Cash on delivery is available only for orders under ₹5,000.'
                        : option.desc}
                    </span>
                  </span>
                </label>
              )
            })}
          </div>

          {payment.method === 'upi' ? (
            <div className="flex flex-col gap-4 border-[3px] border-ink bg-cream p-4">
              <div className="flex flex-col gap-2">
                <span className="font-mono text-xs font-medium uppercase tracking-wide text-ink">
                  Choose a UPI app
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {UPI_APPS.map((app) => (
                    <Chip
                      key={app}
                      selected={payment.upiApp === app}
                      onClick={() => {
                        payment.setUpiApp(payment.upiApp === app ? null : app)
                        setPaymentFailure(null)
                      }}
                    >
                      {app}
                    </Chip>
                  ))}
                </div>
              </div>

              <Input
                label="Pay with UPI ID"
                placeholder="name@bank"
                autoComplete="off"
                value={payment.upiId}
                onChange={(event) => {
                  payment.setUpiId(event.target.value)
                  setPaymentFailure(null)
                }}
                onBlur={() => payment.setUpiTouched(true)}
                error={payment.upiError ?? undefined}
                hint="Or pick one of the apps above. Use fail@upi to test a failed payment."
              />
            </div>
          ) : null}

          {payment.method === 'card' ? (
            <div className="flex flex-col gap-4 border-[3px] border-ink bg-cream p-4">
              <p className="border-2 border-dashed border-ink bg-tangerine/20 px-3 py-2 font-mono text-xs text-ink">
                Demo mode. Try <span className="font-medium">4111 1111 1111 1111</span>
              </p>

              <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <Input
                      label="Card number"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      maxLength={19}
                      placeholder="4111 1111 1111 1111"
                      value={payment.card.number}
                      onChange={(event) => {
                        payment.setCardField('number', event.target.value)
                        setPaymentFailure(null)
                      }}
                      onBlur={() => payment.markCardTouched('number')}
                      error={payment.cardErrors.number}
                      className="font-mono"
                    />
                  </div>
                  {payment.cardBrand ? (
                    <span
                      aria-label={`Detected card brand: ${payment.cardBrand}`}
                      className="inline-flex min-h-[44px] w-fit shrink-0 items-center border-[3px] border-ink bg-lime px-3 font-mono text-xs font-medium uppercase text-ink shadow-brut-sm sm:mt-5"
                    >
                      {payment.cardBrand}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Expiry (MM/YY)"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  maxLength={5}
                  placeholder="08/29"
                  value={payment.card.expiry}
                  onChange={(event) => {
                    payment.setCardField('expiry', event.target.value)
                    setPaymentFailure(null)
                  }}
                  onBlur={() => payment.markCardTouched('expiry')}
                  error={payment.cardErrors.expiry}
                  className="font-mono"
                />

                <Input
                  label="CVV"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={3}
                  placeholder="123"
                  value={payment.card.cvv}
                  onChange={(event) => {
                    payment.setCardField('cvv', event.target.value)
                    setPaymentFailure(null)
                  }}
                  onBlur={() => payment.markCardTouched('cvv')}
                  error={payment.cardErrors.cvv}
                  className="font-mono"
                />
              </div>

              <Input
                label="Name on card"
                autoComplete="cc-name"
                placeholder="e.g. Rahul Dev Manna"
                value={payment.card.name}
                onChange={(event) => {
                  payment.setCardField('name', event.target.value)
                  setPaymentFailure(null)
                }}
                onBlur={() => payment.markCardTouched('name')}
                error={payment.cardErrors.name}
              />
            </div>
          ) : null}

          {payment.method === 'netbanking' ? (
            <div className="flex flex-col gap-4 border-[3px] border-ink bg-cream p-4">
              <div className="flex flex-col gap-2">
                <span className="font-mono text-xs font-medium uppercase tracking-wide text-ink">
                  Popular banks
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {POPULAR_BANKS.map((bankName) => (
                    <Chip
                      key={bankName}
                      selected={payment.bank === bankName}
                      onClick={() => {
                        payment.setBank(bankName)
                        setPaymentFailure(null)
                      }}
                    >
                      {bankName}
                    </Chip>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="other-banks-select"
                  className="font-mono text-xs font-medium uppercase tracking-wide text-ink"
                >
                  Other banks
                </label>
                <select
                  id="other-banks-select"
                  value={otherBankValue}
                  onChange={(event) => {
                    payment.setBank(event.target.value)
                    setPaymentFailure(null)
                  }}
                  className="min-h-[44px] w-full cursor-pointer border-[3px] border-ink bg-cream px-3 py-2 font-sans text-base text-ink shadow-brut-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                >
                  <option value="">Select another bank</option>
                  {OTHER_BANKS.map((bankName) => (
                    <option key={bankName} value={bankName}>
                      {bankName}
                    </option>
                  ))}
                </select>
              </div>

              {payment.bank ? (
                <p className="font-mono text-xs text-ink/85">
                  Selected bank: <span className="font-medium">{payment.bank}</span>
                </p>
              ) : null}
            </div>
          ) : null}

          {payment.method === 'cod' ? (
            <div className="border-[3px] border-ink bg-cream p-4 font-mono text-xs text-ink">
              Pay <span className="font-medium">{formatINR(pricing.payable)}</span> in cash or
              UPI when your order arrives.
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            {!processing && payment.validationReason ? (
              <p className="font-mono text-xs text-ink/80">{payment.validationReason}</p>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={!payment.isMethodValid || processing}
            >
              {processing ? (
                <>
                  <span
                    aria-hidden="true"
                    className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-ink border-t-transparent motion-reduce:animate-none"
                  />
                  <span>Planting your order…</span>
                </>
              ) : (
                payButtonLabel
              )}
            </Button>
          </div>
        </fieldset>
      </form>
    </section>
  )
}
