import { Link } from 'react-router-dom'
import { Button, Sticker } from '../components/ui'

export function SuccessPage() {
  return (
    <section className="flex flex-col items-start gap-5">
      <Sticker variant="lime" angle="left">
        Order Confirmed
      </Sticker>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
        Spikes on the way!
      </h1>
      <p className="max-w-lg text-base">
        Your order receipt and summary will be rendered on this screen.
      </p>
      <Link to="/">
        <Button variant="primary">Back to Shop</Button>
      </Link>
    </section>
  )
}
