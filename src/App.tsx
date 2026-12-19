import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { useCouponGuard } from './hooks/useCouponGuard'
import { BagPage } from './pages/BagPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { CouponsPage } from './pages/CouponsPage'
import { ListingPage } from './pages/ListingPage'
import { StyleguidePage } from './pages/StyleguidePage'
import { SuccessPage } from './pages/SuccessPage'

export function App() {
  useCouponGuard()

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<ListingPage />} />
          <Route path="/bag" element={<BagPage />} />
          <Route path="/coupons" element={<CouponsPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="/styleguide" element={<StyleguidePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
