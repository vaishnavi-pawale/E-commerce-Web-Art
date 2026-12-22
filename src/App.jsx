import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnnouncementBar } from './components/AnnouncementBar'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { FloatingCurrency } from './components/FloatingCurrency'
import { CartDrawer } from './components/CartDrawer'
import { AuthModal } from './components/AuthModal'
import { SearchOverlay } from './components/SearchOverlay'
import { Toast } from './components/Toast'
import { HomePage } from './pages/HomePage'
import { CollectionPage } from './pages/CollectionPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { MailClubPage } from './pages/MailClubPage'
import { PolicyPage } from './pages/PolicyPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export function App() {
  return (
    <div className="min-h-screen flex flex-col bg-blush text-ink">
      <ScrollToTop />
      <AnnouncementBar />
      <Header />
      <FloatingCurrency />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/collections/bookmarks" element={<CollectionPage categorySlug="bookmarks" />} />
          <Route path="/collections/notebooks" element={<CollectionPage categorySlug="notebooks" />} />
          <Route path="/collections/postcards" element={<CollectionPage categorySlug="postcards" />} />
          <Route path="/collections/totebags" element={<CollectionPage categorySlug="totebags" />} />
          <Route path="/collections/stickers" element={<CollectionPage categorySlug="stickers" />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/mail-club" element={<MailClubPage />} />
          <Route path="/policy/:type" element={<PolicyPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </div>

      <Footer />

      <CartDrawer />
      <AuthModal />
      <SearchOverlay />
      <Toast />
    </div>
  )
}

export default App
