import { Outlet } from 'react-router-dom'
import { Footer } from './Footer'
import { Header } from './Header'
import { Marquee } from './Marquee'
import { ToastHost } from './ToastHost'

export function Layout() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-cream text-ink">
      <a
        href="#main-content"
        className="sr-only fixed top-3 left-3 z-[60] border-[3px] border-ink bg-lime px-4 py-2 font-mono text-sm font-medium text-ink shadow-brut focus:not-sr-only focus:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
      >
        Skip to content
      </a>
      <Marquee />
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl px-4 py-6 pb-20 focus:outline-none sm:px-6 sm:py-8 sm:pb-20"
      >
        <Outlet />
      </main>
      <ToastHost />
      <Footer />
    </div>
  )
}
