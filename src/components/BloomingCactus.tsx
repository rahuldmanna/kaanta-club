export function BloomingCactus() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex h-36 w-32 flex-col items-center justify-end"
    >
      {/* Blooming pink flower */}
      <div className="animate-flower-bloom absolute top-3 left-1/2 z-20 flex h-8 w-8 -translate-x-1/2 items-center justify-center">
        <span className="absolute h-8 w-4 rounded-full border-2 border-ink bg-pink" />
        <span className="absolute h-4 w-8 rounded-full border-2 border-ink bg-pink" />
        <span className="relative z-10 h-3 w-3 rounded-full border-2 border-ink bg-tangerine" />
      </div>

      {/* Growing cactus body + arms */}
      <div className="animate-cactus-grow relative z-10 flex items-end justify-center">
        {/* Left arm */}
        <div className="-mr-1 mb-5 h-9 w-5 rounded-t-full border-[3px] border-ink bg-lime" />
        {/* Main stem */}
        <div className="relative h-20 w-10 rounded-t-full border-[3px] border-ink bg-lime">
          <span className="absolute top-6 left-2 h-1 w-1 rounded-full bg-ink" />
          <span className="absolute top-6 right-2 h-1 w-1 rounded-full bg-ink" />
          <span className="absolute top-9 left-1/2 h-1.5 w-3 -translate-x-1/2 rounded-b-full border-b-2 border-ink" />
        </div>
        {/* Right arm */}
        <div className="-ml-1 mb-7 h-7 w-5 rounded-t-full border-[3px] border-ink bg-lime" />
      </div>

      {/* Pot */}
      <div className="relative z-20 -mt-1 flex flex-col items-center">
        <div className="h-3 w-20 border-[3px] border-ink bg-cream" />
        <div className="h-9 w-16 border-x-[3px] border-b-[3px] border-ink bg-tangerine shadow-brut-sm" />
      </div>
    </div>
  )
}
