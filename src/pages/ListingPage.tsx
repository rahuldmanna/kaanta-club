import { Link } from 'react-router-dom'
import { Button, Sticker } from '../components/ui'

export function ListingPage() {
  return (
    <section className="flex flex-col items-start gap-6">
      <Sticker variant="pink" angle="left">
        Plants that fight back
      </Sticker>
      <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
        Kaanta Club Shop
      </h1>
      <p className="max-w-xl text-base leading-relaxed">
        Cacti, succulents, and quirky pots coming right up. For now, check out the UI primitives
        on the styleguide or hop between placeholder screens.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link to="/bag">
          <Button variant="primary">Go to Bag</Button>
        </Link>
        <Link to="/styleguide">
          <Button variant="secondary">View Styleguide</Button>
        </Link>
      </div>
    </section>
  )
}
