# Kaanta Club

> **Plants that fight back.**

A 5-screen neo-brutalist mock shopping flow for cacti, succulents, quirky pots, and plant care:
**Listing (`/`) → Bag (`/bag`) → Coupons (`/coupons`) → Checkout (`/checkout`) → Success (`/success`)**.
There is also a temporary `/styleguide` route showing every UI primitive across states.

No backend is used — catalog, coupons, addresses, and payment processing are all mocked on the client.

**Live demo:** [https://kaanta-club.vercel.app/](https://kaanta-club.vercel.app/)
**Demo video:** [Watch 1–2 min walkthrough (Google Drive)](https://drive.google.com/file/d/1rdRy4jKkJT62ZYuqDJuP2MEbgFiYYpvI/view?usp=sharing)

---

## Screenshots

| Screen | Desktop | Mobile |
| --- | --- | --- |
| **01 · Product listing (`/`)** | ![Listing desktop](./screenshots/01-listing-desktop.png) | ![Listing mobile](./screenshots/01-listing-mobile.png) |
| **02 · Bag (`/bag`)** | ![Bag desktop](./screenshots/02-bag-desktop.png) | ![Bag mobile](./screenshots/02-bag-mobile.png) |
| **03 · Coupons (`/coupons`)** | ![Coupons desktop](./screenshots/03-coupons-desktop.png) | ![Coupons mobile](./screenshots/03-coupons-mobile.png) |
| **04 · Checkout (`/checkout`)** | ![Checkout desktop](./screenshots/04-checkout-desktop.png) | ![Checkout mobile](./screenshots/04-checkout-mobile.png) |
| **05 · Success (`/success`)** | ![Success desktop](./screenshots/05-success-desktop.png) | ![Success mobile](./screenshots/05-success-mobile.png) |

---

## Stack & why

- **React 19 + TypeScript + Vite 8** — Fast dev/build loop and strict typing across stores, pricing, and validators.
- **Tailwind CSS v4 (`@tailwindcss/vite`)** — Design tokens (`cream`, `ink`, `lime`, `pink`, `tangerine`, `error`, `shadow-brut`) defined directly via `@theme` in `src/index.css`.
- **React Router (`react-router-dom`)** — Client-side routing for the 5-screen flow plus URL query param sync (`?sort=&cat=`) on `/`.
- **Zustand (`persist`)** — Minimal persisted client state for bag (`kaanta-bag`), saved addresses (`kaanta-addresses`), and last order (`kaanta-order`). Card details are never persisted.
- **Vitest** — Fast unit and integration-style tests for formatters, catalog sorting/filtering, pricing, validators, and bag store flows.
- **oxlint** — Fast linting for React, TypeScript, and hook/purity rules.

---

## Setup & run

```bash
npm install
npm run dev
```

Build for production and preview locally:

```bash
npm run build
npm run preview
```

Lint and test:

```bash
npm run lint
npm test
```

*(There are 6 Vitest test files covering 46 tests.)*

---

## Folder structure

```text
src/
  components/
    ui/                 # Button, Chip, Sticker, Input, Skeleton primitives
    AddressSection.tsx  # Saved addresses picker + inline-validated add form
    BagItemCard.tsx     # Line item card, variant switcher, qty stepper, remove/undo
    BloomingCactus.tsx  # CSS growing cactus & blooming pink flower for /success
    CouponCard.tsx      # Dashed code badge, BEST OFFER, Copy code, Terms toggle
    Footer.tsx          # Fixed bottom footer always visible on every screen
    Header.tsx          # Logo link + live Bag button with pop badge
    Layout.tsx          # Skip link, Marquee, Header, <main>, ToastHost, Footer
    Marquee.tsx         # Scrolling announcement strip
    PaymentSection.tsx  # UPI, Card, Net banking, COD selector & mock payment flow
    PriceBreakdown.tsx  # Pure display breakdown taking PricingSummary
    ProductCard.tsx     # Tilted neo-brutalist card with fallback image & sticker
    ProductCardSkeleton.tsx
    ToastHost.tsx       # aria-live="polite" toast stack with optional Undo/View actions
    VariantPickerDialog.tsx # Native <dialog> bottom sheet (mobile) / modal (desktop)
  data/
    coupons.ts          # 6 mock coupons with relative daysFromNow() expiries
    products.ts         # 14 mock products mapped to /products/{slug}.jpg
  hooks/
    useCatalog.ts       # Simulated 700ms first-load delay returning PRODUCTS
    useCouponGuard.ts   # Auto-removes invalid coupons with a warning toast
    usePaymentForm.ts   # Local-only card state, validators, last-method-type persistence
    usePricing.ts       # Memoized wrapper around computePricing()
  lib/
    catalog.ts          # Pure filterProducts, sortProducts (stable), countByCategory, param parsers
    format.ts           # Intl en-IN formatINR, formatDate, formatDateTime, discountPercent
    pricing.ts          # Single source of truth: computePricing, evaluateCoupon, isCodAllowed
    validators.ts       # Pure address, UPI, Luhn, brand detection, expiry, CVV, name validators
  pages/
    BagPage.tsx
    CheckoutPage.tsx
    CouponsPage.tsx
    ListingPage.tsx
    StyleguidePage.tsx
    SuccessPage.tsx
  store/
    addressStore.ts     # Persisted key: "kaanta-addresses" (2 seeded addresses)
    bagStore.ts         # Persisted key: "kaanta-bag" (lines & couponCode only)
    orderStore.ts       # Persisted key: "kaanta-order" (lastOrder snapshot)
  types.ts              # Shared TypeScript interfaces
```

---

## Pricing & coupon rules

All totals, line totals, discounts, delivery fees, free-delivery progress, and payable amounts are derived in **one pure function**: `computePricing()` in `src/lib/pricing.ts`. Components never perform their own price arithmetic.

- **Money formatting:** `Intl.NumberFormat('en-IN')` via `formatINR()` — `₹` symbol, zero decimal places, rounded via `Math.round`.
- **Line & subtotal math:**
  - `subtotal = sum(Math.round(price) × qty)`
  - `totalMRP = sum(Math.round(mrp) × qty)`
  - `productDiscount = Math.max(0, totalMRP − subtotal)`
- **Delivery:** Free (`₹0`) when the bag is empty or when **pre-coupon** `subtotal ≥ ₹999`; otherwise `₹49`.
- **Coupon eligibility:** One coupon code at a time (only the code string is stored in `bagStore`; validity is derived on every render). Minimum order is always checked against the **item subtotal BEFORE coupon**.
  - **Percent coupon:** `Math.round(subtotal × pct / 100)`, capped at `maxDiscount` (and never exceeding `subtotal`).
  - **Flat coupon:** `Math.round(value)`, capped at `subtotal`.
  - If a bag edit drops the subtotal below a stored coupon's minimum order, `useCouponGuard` automatically removes the coupon and pushes a warning toast.
- **Payable & savings:**
  - `payable = Math.max(0, subtotal − couponDiscount + deliveryFee)`
  - `totalSavings = productDiscount + couponDiscount`
- **Bag keys:** Lines are keyed by `productId::variant`. Adding or changing into an existing key merges quantities (clamped to `1–10`).

### Included mock coupons (`src/data/coupons.ts`)
Expiry dates are generated relative to today via `daysFromNow()` so active coupons stay valid during review:
- `KAANTA200` — Flat `₹200`, min `₹1,499` (+30 days)
- `SPIKY15` — 15% up to `₹300`, min `₹799` (+14 days)
- `FIRSTPOT` — Flat `₹100`, min `₹499` (+20 days)
- `THORN10` — 10% up to `₹150`, min `₹299` (+7 days)
- `MEGAPLANT` — 20% up to `₹800`, min `₹3,000` (+25 days)
- `WILTED50` — Flat `₹50`, min `₹199` (expired yesterday)

---

## Mocked behaviours

- **Catalog loading:** `useCatalog` simulates a 700ms load on the first visit using 8 skeleton cards (uses a module-level flag so navigating back to `/` doesn't re-flash).
- **UPI failure simulation:** Entering the exact UPI ID `fail@upi` and paying triggers a ~2s delay followed by a `role="alert"` failure banner (`"Payment didn't take root. No money was taken. Try again?"`) with a **Retry** button. The bag remains intact.
- **Test card:** Card mode hints `4111 1111 1111 1111` (passes Luhn and detects as Visa). Mastercard (`51–55`, `2221–2720`) and RuPay (`60`, `65`, `81`, `82`, `508`) prefixes are also detected.
- **Card privacy:** Card number, expiry, CVV, and name live only in local React state inside `usePaymentForm`, are never stored in Zustand/`localStorage`/URL, and the ref is cleared on unmount. Only the last-used payment method *type* (`upi`, `card`, `netbanking`, `cod`) is remembered in `localStorage` (`kaanta-last-payment-method`).
- **Cash on delivery rule:** Allowed only when `payable < ₹5,000` (`isCodAllowed`). At `₹5,000` or above, COD is disabled with an explanatory message; if it was selected before crossing the threshold, it auto-switches to UPI with a warning toast.
- **Order confirmation:** Generates an order ID (`KC` + 8 random digits), saves an `OrderSnapshot` (with copied lines, pricing, address, ETA = today + 4 days, and masked payment label like `Card •••• 1111 (Visa)`) in `orderStore`, and clears the bag on success.

---

## Accessibility notes

- **Skip link** (`Skip to content`) targeting `<main id="main-content">`.
- **Single `<h1>` per page** with consistent heading order across all routes.
- **44px minimum tap targets** on buttons, chips, steppers, links, selects, and dialog controls.
- **Labels & error associations:** Every input/select has a visible `<label htmlFor>`, inline errors use `aria-invalid`, `aria-describedby`, and `aria-live="polite"`, and error text uses `text-ink` over `bg-error/15` with a left border for high WCAG contrast.
- **Never colour-only meaning:** Selected chips/options show text/checkmarks, unavailable coupons show explicit `⚠` reasons, and disabled COD explains the `₹5,000` rule.
- **Native `<dialog>`** for the variant picker (bottom sheet on mobile, centered modal on desktop): traps focus, closes on `Esc`/backdrop/Close button, and returns focus to the trigger button.
- **Reduced motion:** Marquee scrolling, card tilt, sticker rotation, badge pop animation, and the `/success` cactus-grow/flower-bloom animation are all disabled under `prefers-reduced-motion: reduce`.
- **Toast placement:** `aria-live="polite"` toast stack sits above the fixed `Footer`, and shifts higher on mobile `/checkout` (`bottom-32 lg:bottom-14`) so it never overlaps the sticky summary bar.

---

## Deployment

`vercel.json` includes an SPA rewrite (`/(.*) -> /index.html`) so deep links like `/bag`, `/coupons`, `/checkout`, and `/success` work on hard refresh.

---

## Trade-offs

- **Mocked client-side data:** Everything lives in the browser with `localStorage` persistence; there is no real inventory, authentication, or server-side price verification.
- **Static catalog images:** Product photos are served from `public/products/{slug}.jpg` with no CDN resizing/responsive `srcset`.
- **No React Testing Library DOM suite yet:** Vitest currently tests all pure logic (`format`, `catalog`, `pricing`, `validators`), `bagStore` actions, and end-to-end state/pricing flows, while UI/keyboard interactions are verified manually.
- **Temporary `/styleguide` route:** Kept in the router for reviewing UI primitives during development.

---

## What I'd improve with more time

- Add React Testing Library / Playwright end-to-end tests covering full keyboard navigation, `<dialog>` focus return, and mobile breakpoint overflow checks.
- Optimize product images (WebP/AVIF + responsive `srcset`) for faster mobile loads.
- Support editing/deleting saved addresses and persisting a multi-order history list instead of only `lastOrder`.
- Replace the temporary `/styleguide` route or gate it behind dev mode before production release.
- Add a product detail page (`/product/:slug`) for care instructions and larger photos.
