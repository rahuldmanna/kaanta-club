const MARQUEE_ITEMS = [
  'FREE DELIVERY ABOVE ₹999',
  'NO WATERING REQUIRED',
  'PLANTS THAT FIGHT BACK',
  'PACKED WITH EXTRA SPINES',
]

const MARQUEE_LINE = MARQUEE_ITEMS.join(' ✦ ') + ' ✦ '

export function Marquee() {
  return (
    <div
      className="w-full overflow-hidden border-b-[3px] border-ink bg-tangerine py-2 text-ink"
      role="region"
      aria-label="Store announcements"
    >
      <div className="animate-marquee flex w-max whitespace-nowrap font-mono text-xs font-medium uppercase tracking-wider">
        <span className="pr-4">{MARQUEE_LINE.repeat(3)}</span>
        <span className="pr-4" aria-hidden="true">
          {MARQUEE_LINE.repeat(3)}
        </span>
      </div>
    </div>
  )
}
