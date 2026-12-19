import { useState, type FormEvent } from 'react'
import { validateAddress, type AddressErrors } from '../lib/validators'
import { useAddressStore } from '../store/addressStore'
import type { OrderAddress } from '../types'
import { Button, Input } from './ui'

const EMPTY_FORM: OrderAddress = {
  name: '',
  phone: '',
  line1: '',
  city: '',
  state: '',
  pincode: '',
}

export function AddressSection() {
  const addresses = useAddressStore((state) => state.addresses)
  const selectedId = useAddressStore((state) => state.selectedId)
  const selectAddress = useAddressStore((state) => state.selectAddress)
  const addAddress = useAddressStore((state) => state.addAddress)

  const [mode, setMode] = useState<'summary' | 'list' | 'add'>('summary')
  const [form, setForm] = useState<OrderAddress>(EMPTY_FORM)
  const [errors, setErrors] = useState<AddressErrors>({})

  const selectedAddress =
    addresses.find((addr) => addr.id === selectedId) ?? addresses[0] ?? null

  function updateField(field: keyof OrderAddress, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  function handleSaveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateAddress(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    addAddress(form)
    setForm(EMPTY_FORM)
    setErrors({})
    setMode('summary')
  }

  return (
    <section
      aria-labelledby="delivery-address-heading"
      className="flex flex-col gap-5 border-[3px] border-ink bg-cream p-5 shadow-brut sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="delivery-address-heading"
          className="font-sans text-xl font-extrabold text-ink"
        >
          1. Delivery address
        </h2>

        <div className="flex flex-wrap gap-2">
          {mode === 'summary' && addresses.length > 1 ? (
            <Button
              variant="secondary"
              onClick={() => setMode('list')}
              className="px-3.5 text-sm"
            >
              Change
            </Button>
          ) : null}

          {mode !== 'add' ? (
            <Button
              variant="secondary"
              onClick={() => {
                setErrors({})
                setMode('add')
              }}
              className="px-3.5 text-sm"
            >
              Add new address
            </Button>
          ) : (
            <Button
              variant="secondary"
              onClick={() => {
                setErrors({})
                setMode('summary')
              }}
              className="px-3.5 text-sm"
            >
              Cancel
            </Button>
          )}
        </div>
      </div>

      {mode === 'summary' && selectedAddress ? (
        <div className="border-2 border-ink bg-cream p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-sans text-base font-extrabold text-ink">
              {selectedAddress.name}
            </span>
            {selectedAddress.label ? (
              <span className="border-2 border-ink bg-lime px-2 py-0.5 font-mono text-[11px] font-medium uppercase text-ink">
                {selectedAddress.label}
              </span>
            ) : null}
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/90">
            {selectedAddress.line1}, {selectedAddress.city}, {selectedAddress.state} –{' '}
            <span className="font-mono">{selectedAddress.pincode}</span>
          </p>
          <p className="mt-1 font-mono text-xs text-ink/80">
            Mobile: {selectedAddress.phone}
          </p>
        </div>
      ) : null}

      {mode === 'list' ? (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 font-mono text-xs font-medium uppercase tracking-wide text-ink/80">
            Select a saved address
          </legend>
          {addresses.map((addr) => {
            const checked = addr.id === selectedAddress?.id
            return (
              <label
                key={addr.id}
                className={[
                  'flex min-h-[44px] cursor-pointer items-start gap-3 border-[3px] border-ink p-4',
                  checked ? 'bg-lime/40 shadow-brut-sm' : 'bg-cream',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="saved-address"
                  checked={checked}
                  onChange={() => {
                    selectAddress(addr.id)
                    setMode('summary')
                  }}
                  className="mt-1 h-4 w-4 accent-ink focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                />
                <span className="flex flex-col gap-0.5 text-sm">
                  <span className="flex flex-wrap items-center gap-2 font-sans font-extrabold text-ink">
                    <span>{addr.name}</span>
                    {addr.label ? (
                      <span className="border-2 border-ink bg-cream px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase">
                        {addr.label}
                      </span>
                    ) : null}
                  </span>
                  <span className="text-ink/90">
                    {addr.line1}, {addr.city}, {addr.state} –{' '}
                    <span className="font-mono">{addr.pincode}</span>
                  </span>
                  <span className="font-mono text-xs text-ink/80">
                    Mobile: {addr.phone}
                  </span>
                </span>
              </label>
            )
          })}
        </fieldset>
      ) : null}

      {mode === 'add' ? (
        <form onSubmit={handleSaveAddress} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              autoComplete="name"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              error={errors.name}
              placeholder="e.g. Ananya Sen"
            />
            <Input
              label="Mobile number"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel-national"
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              error={errors.phone}
              placeholder="10-digit number (6–9...)"
            />
          </div>

          <Input
            label="Address line"
            autoComplete="street-address"
            value={form.line1}
            onChange={(event) => updateField('line1', event.target.value)}
            error={errors.line1}
            placeholder="Flat/House no., building, street"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="City"
              autoComplete="address-level2"
              value={form.city}
              onChange={(event) => updateField('city', event.target.value)}
              error={errors.city}
              placeholder="e.g. Kolkata"
            />
            <Input
              label="State"
              autoComplete="address-level1"
              value={form.state}
              onChange={(event) => updateField('state', event.target.value)}
              error={errors.state}
              placeholder="e.g. West Bengal"
            />
            <Input
              label="Pincode"
              inputMode="numeric"
              maxLength={6}
              autoComplete="postal-code"
              value={form.pincode}
              onChange={(event) => updateField('pincode', event.target.value)}
              error={errors.pincode}
              placeholder="6 digits"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button type="submit" variant="primary">
              Save and deliver here
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setErrors({})
                setMode('summary')
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}
    </section>
  )
}
