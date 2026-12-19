import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePricing } from '../hooks/usePricing'

export function Header() {
  const { itemCount: bagCount } = usePricing()
  const prevCountRef = useRef(bagCount)
  const [popping, setPopping] = useState(false)

  useEffect(() => {
    if (prevCountRef.current !== bagCount) {
      prevCountRef.current = bagCount
      setPopping(true)
    }
  }, [bagCount])

  const bagLabel = `Bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`

  return (
    <header className="w-full border-b-[3px] border-ink bg-cream">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 font-sans text-xl font-extrabold tracking-tight text-ink focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:text-2xl"
        >
          <span aria-hidden="true">🌵</span>
          <span>Kaanta Club</span>
        </Link>

        <Link
          to="/bag"
          aria-label={bagLabel}
          className={[
            'inline-flex min-h-[44px] items-center gap-2 border-[3px] border-ink bg-lime px-4 py-1.5 font-mono text-sm font-medium text-ink shadow-brut transition-[transform,box-shadow] duration-100',
            'hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brut-sm',
            'active:translate-x-[4px] active:translate-y-[4px] active:shadow-none',
            'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
            'motion-reduce:transition-none',
          ].join(' ')}
        >
          <span>Bag</span>
          <span
            onAnimationEnd={() => setPopping(false)}
            className={[
              'inline-flex min-w-[24px] items-center justify-center border-2 border-ink bg-cream px-1.5 py-0.5 text-xs font-medium leading-none',
              popping ? 'animate-badge-pop' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {bagCount}
          </span>
        </Link>
      </div>
    </header>
  )
}
