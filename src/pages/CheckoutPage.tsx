import { Link } from 'react-router-dom'
import { Button } from '../components/ui'

export function CheckoutPage() {
  return (
    <section className="flex flex-col items-start gap-5">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Checkout</h1>
      <p className="max-w-lg text-base">
        Address details and mocked payment methods (UPI, Card, COD) will live here.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link to="/bag">
          <Button variant="secondary">← Back to Bag</Button>
        </Link>
        <Link to="/success">
          <Button variant="primary">Preview Success</Button>
        </Link>
      </div>
    </section>
  )
}
