import { useState } from 'react'
import { Button, Chip, Input, Skeleton, Sticker } from '../components/ui'

export function StyleguidePage() {
  const [selectedChip, setSelectedChip] = useState<string>('Cacti')
  const [email, setEmail] = useState<string>('')

  const categories = ['All', 'Cacti', 'Succulents', 'Pots']

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col items-start gap-2 border-b-[3px] border-ink pb-6">
        <Sticker variant="tangerine" angle="left">
          Temporary Route
        </Sticker>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Kaanta Club Styleguide
        </h1>
        <p className="max-w-2xl text-base">
          Visual check for every neo-brutalist UI primitive across default, hover, active, focus,
          selected, error, and disabled states.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-extrabold">Color Tokens &amp; Typography</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { name: 'Cream', hex: '#FFF6E5', bg: 'bg-cream' },
            { name: 'Ink', hex: '#141414', bg: 'bg-ink text-cream' },
            { name: 'Lime', hex: '#C8F04A', bg: 'bg-lime' },
            { name: 'Pink', hex: '#FF5CA8', bg: 'bg-pink' },
            { name: 'Tangerine', hex: '#FF8A1F', bg: 'bg-tangerine' },
            { name: 'Error', hex: '#FF4D2E', bg: 'bg-error' },
          ].map((token) => (
            <div
              key={token.name}
              className={`border-[3px] border-ink p-4 shadow-brut ${token.bg}`}
            >
              <div className="font-sans text-sm font-extrabold">{token.name}</div>
              <div className="font-mono text-xs">{token.hex}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-extrabold">Button</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary">Primary Lime</Button>
          <Button variant="secondary">Secondary Cream</Button>
          <Button variant="danger">Danger</Button>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary" disabled>
            Primary Disabled
          </Button>
          <Button variant="secondary" disabled>
            Secondary Disabled
          </Button>
          <Button variant="danger" disabled>
            Danger Disabled
          </Button>
        </div>
        <div className="max-w-sm">
          <Button variant="primary" fullWidth>
            Full Width Primary
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-extrabold">Chip</h2>
        <div className="flex flex-wrap items-center gap-3">
          {categories.map((cat) => (
            <Chip
              key={cat}
              selected={selectedChip === cat}
              onClick={() => setSelectedChip(cat)}
            >
              {cat}
            </Chip>
          ))}
          <Chip disabled>Disabled</Chip>
          <Chip selected disabled>
            Selected Disabled
          </Chip>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-extrabold">Sticker</h2>
        <div className="flex flex-wrap items-center gap-5 py-2">
          <Sticker variant="pink" angle="left">
            30% Off
          </Sticker>
          <Sticker variant="tangerine" angle="right">
            Best Offer
          </Sticker>
          <Sticker variant="lime" angle="left">
            New Drop
          </Sticker>
          <Sticker variant="cream" angle="flat">
            Low Water
          </Sticker>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-extrabold">Input</h2>
        <div className="grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
          <Input
            label="Full Name"
            placeholder="e.g. Rahul Dev Manna"
            hint="As printed on your delivery bell."
          />
          <Input
            label="UPI ID"
            placeholder="name@upi"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error="Enter a valid UPI ID like name@upi."
          />
          <Input label="Pincode" placeholder="700001" disabled value="700001" />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-extrabold">Skeleton</h2>
        <div className="grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-3 border-[3px] border-ink bg-cream p-4 shadow-brut">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-5 w-3/4" bordered={false} />
            <Skeleton className="h-4 w-1/2" bordered={false} />
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="flex flex-col gap-3 border-[3px] border-ink bg-cream p-4 shadow-brut">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-5 w-2/3" bordered={false} />
            <Skeleton className="h-4 w-1/3" bordered={false} />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      </section>
    </div>
  )
}
