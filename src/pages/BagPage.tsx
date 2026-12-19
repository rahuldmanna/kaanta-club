import { Link } from 'react-router-dom'
import { Button } from '../components/ui'

export function BagPage() {
  return (
    <section className="flex flex-col items-start gap-5">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Your Bag</h1>
      <p className="max-w-lg text-base">
        Nothing prickly in here yet. Bag items and live totals will live on this screen.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link to="/">
          <Button variant="secondary">← Back to Shop</Button>
        </Link>
        <Link to="/coupons">
          <Button variant="primary">Browse Coupons</Button>
        </Link>
      </div>
    </section>
  )
}
