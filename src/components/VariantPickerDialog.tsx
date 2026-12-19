import { useEffect, useId, useRef, useState } from 'react'
import { formatINR } from '../lib/format'
import type { Product } from '../types'
import { Button, Chip } from './ui'

export interface VariantPickerDialogProps {
  product: Product | null
  onClose: () => void
  onConfirm: (product: Product, variant: string) => void
}

export function VariantPickerDialog({
  product,
  onClose,
  onConfirm,
}: VariantPickerDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [imgFailed, setImgFailed] = useState(false)
  const titleId = useId()
  const hintId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (product) {
      if (!dialog.open) {
        dialog.showModal()
      }
      closeButtonRef.current?.focus()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [product])

  function handleConfirm() {
    if (!product || !selected) return
    onConfirm(product, selected)
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        // Close when clicking the native backdrop outside the dialog panel.
        if (event.target === dialogRef.current) {
          onClose()
        }
      }}
      className={[
        'm-0 mt-auto w-full max-w-none border-0 border-t-[3px] border-ink bg-cream p-0 text-ink',
        'sm:m-auto sm:w-full sm:max-w-md sm:border-[3px] sm:shadow-brut',
      ].join(' ')}
    >
      {product ? (
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-20 w-20 shrink-0 overflow-hidden border-[3px] border-ink bg-cream">
                {imgFailed ? (
                  <div className="flex h-full w-full items-center justify-center bg-tangerine/20 text-2xl">
                    <span aria-hidden="true">🌵</span>
                  </div>
                ) : (
                  <img
                    src={product.image}
                    alt={product.name}
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-mono text-xs font-medium uppercase tracking-wider text-ink/75">
                  {product.brand}
                </span>
                <h2 id={titleId} className="font-sans text-xl font-extrabold leading-tight">
                  {product.name}
                </h2>
                <p className="font-mono text-base font-medium text-ink">
                  {formatINR(product.price)}
                </p>
              </div>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close variant picker"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center border-[3px] border-ink bg-cream font-mono text-lg font-bold text-ink shadow-brut-sm hover:bg-ink hover:text-cream focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 font-mono text-xs font-medium uppercase tracking-wide text-ink">
              {product.variantLabel}
            </legend>
            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((variant) => (
                <Chip
                  key={variant}
                  selected={selected === variant}
                  onClick={() => setSelected(variant)}
                >
                  {variant}
                </Chip>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-2">
            {!selected ? (
              <p id={hintId} className="font-mono text-xs text-ink/80">
                Pick a {product.variantLabel.toLowerCase()} first
              </p>
            ) : null}
            <Button
              variant="primary"
              fullWidth
              disabled={!selected}
              aria-describedby={!selected ? hintId : undefined}
              onClick={handleConfirm}
            >
              Add to bag
            </Button>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
