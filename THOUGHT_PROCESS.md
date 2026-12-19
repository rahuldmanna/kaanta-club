# Kaanta Club: Thought Process

## Design direction
Kaanta Club ("kaanta" = thorn) sells cacti, succulents, and pots under the tagline "Plants that fight back." I wanted something that couldn't be mistaken for a generic dashboard, so I went neo-brutalist: thick 3px ink borders, hard offset shadows, flat loud colours (lime, hot pink, tangerine on cream), and chunky Bricolage Grotesque headings. Prices, labels, and coupon codes are in DM Mono, which also keeps totals aligned and easy to scan.

Buttons behave like physical keys: the shadow shrinks on hover while the element shifts 2px, and disappears on press. Personality lives in headings, empty states, and the coupon screen ("Your bag is drier than the Thar."). Checkout is deliberately calmer, with plain wording on payment errors, because that screen has to earn trust. Plants were also a practical choice: strong free photography, natural variants (pot colour, plus size for the grow light), and a price range (₹249–₹1,499) that exercises every pricing threshold in the brief.

## Key decisions
**One pricing function.** All money maths lives in a single pure `computePricing()` in `src/lib/pricing.ts`. Every screen renders its output — including line totals and free-delivery progress — and no component does its own arithmetic. I store only bag lines and the coupon *code*; totals and coupon validity are always derived. That's how Listing, Bag, Coupons, Checkout, and the Pay button always agree, and it is covered by unit and integration tests.

**Explicit rules where the brief was open:**
- Free delivery (≥ ₹999) and coupon minimums are both measured on the item subtotal *before* the coupon, so applying a coupon never flips free delivery back into a ₹49 fee or breaks its own eligibility.
- Percentage coupons round to whole rupees (`Math.round`) and respect their `maxDiscount` cap. Flat coupons never exceed the subtotal.
- Bag lines are keyed by `productId::variant`. Adding the same key or changing a variant onto an existing line merges quantities (clamped to `1–10`).
- If the bag drops below the applied coupon's minimum order, `useCouponGuard` removes the coupon and shows a warning toast (e.g., `"SPIKY15 removed: your bag is now below ₹799."`) instead of silently showing stale or wrong totals.
- COD is allowed only when `payable < ₹5,000`. If it's selected and the payable amount crosses `₹5,000`, checkout falls back to UPI and shows a notice.

**Success page reads an order snapshot,** not the bag. The bag is cleared when the order succeeds (and again on "Continue shopping" as a safeguard), while `orderStore` persists `lastOrder` under `kaanta-order` so refreshing `/success` still shows the full receipt.

**Card data is never persisted.** Card number, expiry, CVV, and cardholder name live only in local React state inside `usePaymentForm` and are cleared on unmount and on order submission. Only the payment method *type* (`upi`, `card`, `netbanking`, `cod`) is remembered in `localStorage` (`kaanta-last-payment-method`). The order snapshot stores just a readable masked label (e.g., `Card •••• 1111 (Visa)`), never the full card number or CVV.

**Double-tap protection** uses both React state (`processing`) and a ref guard (`submittingRef`), because state updates are asynchronous and state alone can miss a very fast second tap. The whole payment form is also wrapped in `<fieldset disabled={processing}>` while submitting.

**Accessibility:** skip-to-content link, one `<h1>` per page, labelled inputs and selects, errors linked with `aria-describedby` and `aria-invalid`, `aria-live="polite"` for toasts and inline errors, dark ink text on tinted error backgrounds for contrast, visible `focus-visible` rings, 44px minimum tap targets, a native `<dialog>` variant picker (focus trap, `Esc` to close, focus returned to trigger), and `prefers-reduced-motion` support across the marquee, card tilt, stickers, badge pop, and success animation. *(Note: wired in code and statically audited; a live browser keyboard and screen-reader run is the next manual check before the final demo.)*

## Stack
Vite + React + TypeScript + Tailwind CSS v4 + Zustand (`persist`) + React Router + Vitest + oxlint.
There is no backend and no SSR, so Vite keeps the setup simple, and Zustand's persist middleware makes the bag, addresses, and last order survive a refresh with very little code. Configured for Vercel with an SPA rewrite in `vercel.json`.

## Trade-offs
- Mock catalogue of 14 products with a simulated 700 ms load on first visit (8 skeleton cards; skipped on subsequent returns to `/` so navigation doesn't re-flash).
- Variants don't change price, so there is no variant-level pricing logic.
- Pricing runs on the client, which is fine for a demo but wouldn't be trusted in production.
- I cut search, wishlist, a delivery slot picker, saved cards, and receipt download to make sure the core 5-screen flow and edge cases were finished and tested first.
- I used AI tooling (Antigravity, Claude) for scaffolding and review, working one small step at a time, and I read and can explain every line.

## With more time
- Server-side pricing and coupon validation so the client isn't trusted for totals.
- Playwright end-to-end tests for the full flow, plus a real screen-reader pass (NVDA/VoiceOver).
- Image optimisation (responsive `srcset`, WebP/AVIF) and a product detail page with larger photos.
- Search, wishlist, a delivery slot picker, and editing/deleting saved addresses.
- Multi-order history and per-variant stock and pricing.
