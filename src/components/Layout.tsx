import { Outlet } from 'react-router-dom'
import { Footer } from './Footer'
import { Header } from './Header'
import { Marquee } from './Marquee'

export function Layout() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-cream text-ink">
      <Marquee />
      <Header />
      <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-20 sm:px-6 sm:py-8 sm:pb-20">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
