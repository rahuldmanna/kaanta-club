import { useState, type FormEvent } from 'react'
import { usePaymentForm } from '../hooks/usePaymentForm'
import { formatINR } from '../lib/format'
import type { UpiApp } from '../lib/validators'
import type { PaymentMethod } from '../types'
import { Button, Chip, Input } from './ui'

const PAYMENT_METHODS: readonly { value: PaymentMethod; label: string; desc: string }[] = [
  { value: 'upi', label: 'UPI', desc: 'Google Pay, PhonePe, Paytm or UPI ID' },
  { value: 'card', label: 'Card', desc: 'Visa, Mastercard or RuPay' },
  { value: 'netbanking', label: 'Net banking', desc: 'Coming in the next step' },
  { value: 'cod', label: 'Cash on delivery', desc: 'Pay when your plants arrive' },
]

const UPI_APPS: readonly UpiApp[] = ['Google Pay', 'PhonePe', 'Paytm']

export interface PaymentSectionProps {
  payable: number
}

export function PaymentSection({ payable }: PaymentSectionProps) {
  const payment = usePaymentForm()
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const valid = payment.validateCurrentMethod()
    if (!valid) {
      setStatusMessage(null)
      return
    }
    setStatusMessage('Payment details look valid. Simulated payment submission will be wired next.')
  }

  return (
    <section
      aria-labelledby="payment-section-heading"
      className="flex flex-col gap-5 border-[3px] border-ink bg-cream p-5 shadow-brut sm:p-6"
    >
      <h2 id="payment-section-heading" className="font-sans text-xl font-extrabold text-ink">
        2. Payment
      </h2>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <fieldset role="radiogroup" aria-label="Payment method" className="flex flex-col gap-2.5">
          <legend className="mb-1 font-mono text-xs font-medium uppercase tracking-wide text-ink/80">
            Choose a payment method
          </legend>

          {PAYMENT_METHODS.map((option) => {
            const selected = payment.method === option.value
            return (
              <label
                key={option.value}
                className={[
                  'flex min-h-[44px] cursor-pointer items-start gap-3 border-[3px] border-ink p-3.5 transition-colors',
                  selected ? 'bg-lime/40 shadow-brut-sm' : 'bg-cream',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="payment-method"
                  value={option.value}
                  checked={selected}
                  onChange={() => {
                    payment.selectMethod(option.value)
                    setStatusMessage(null)
                  }}
                  className="mt-1 h-4 w-4 accent-ink"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="font-sans text-base font-extrabold leading-tight text-ink">
                    {option.label}
                  </span>
                  <span className="font-mono text-xs text-ink/75">{option.desc}</span>
                </span>
              </label>
            )
          })}
        </fieldset>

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
                      setStatusMessage(null)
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
                setStatusMessage(null)
              }}
              onBlur={() => payment.setUpiTouched(true)}
              error={payment.upiError ?? undefined}
              hint="Or pick one of the apps above."
            />
          </div>
        ) : null}

        {payment.method === 'card' ? (
          <div className="flex flex-col gap-4 border-[3px] border-ink bg-cream p-4">
            <p className="border-2 border-dashed border-ink bg-tangerine/20 px-3 py-2 font-mono text-xs text-ink">
              Demo mode. Try <span className="font-medium">4111 1111 1111 1111</span>
            </p>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="Card number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    maxLength={19}
                    placeholder="4111 1111 1111 1111"
                    value={payment.card.number}
                    onChange={(event) => {
                      payment.setCardField('number', event.target.value)
                      setStatusMessage(null)
                    }}
                    onBlur={() => payment.markCardTouched('number')}
                    error={payment.cardErrors.number}
                    className="font-mono"
                  />
                </div>
                {payment.cardBrand ? (
                  <span
                    aria-label={`Detected card brand: ${payment.cardBrand}`}
                    className={[
                      'inline-flex min-h-[44px] shrink-0 items-center border-[3px] border-ink bg-lime px-3 font-mono text-xs font-medium uppercase text-ink shadow-brut-sm',
                      payment.cardErrors.number ? 'mb-6' : '',
                    ].join(' ')}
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
                  setStatusMessage(null)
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
                  setStatusMessage(null)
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
                setStatusMessage(null)
              }}
              onBlur={() => payment.markCardTouched('name')}
              error={payment.cardErrors.name}
            />
          </div>
        ) : null}

        {payment.method === 'netbanking' ? (
          <div className="border-[3px] border-ink bg-cream p-4 font-mono text-xs text-ink/80">
            Net banking bank selector will be added in the next step.
          </div>
        ) : null}

        {payment.method === 'cod' ? (
          <div className="border-[3px] border-ink bg-cream p-4 font-mono text-xs text-ink/80">
            Cash on delivery eligibility and confirmation will be added in the next step.
          </div>
        ) : null}

        {statusMessage ? (
          <p
            role="status"
            aria-live="polite"
            className="border-2 border-ink bg-lime/40 px-3 py-2 font-mono text-xs text-ink"
          >
            ✓ {statusMessage}
          </p>
        ) : null}

        <Button type="submit" variant="primary" fullWidth>
          Pay {formatINR(payable)}
        </Button>
      </form>
    </section>
  )
}
