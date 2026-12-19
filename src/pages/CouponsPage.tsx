import { Link } from 'react-router-dom'
import { Button, Sticker } from '../components/ui'

export function CouponsPage() {
  return (
    <section className="flex flex-col items-start gap-5">
      <Sticker variant="tangerine" angle="right">
        Best Offer
      </Sticker>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Coupons</h1>
      <p className="max-w-lg text-base">
        Discount codes and eligibility checks will appear here.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link to="/bag">
          <Button variant="secondary">← Back to Bag</Button>
        </Link>
        <Link to="/checkout">
          <Button variant="primary">Go to Checkout</Button>
        </Link>
      </div>
    </section>
  )
}
