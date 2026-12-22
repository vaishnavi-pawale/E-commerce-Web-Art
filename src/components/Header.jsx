import { useState, useRef, useEffect } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { Search, User, ShoppingBag, ChevronDown, Menu, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { CURRENCIES, getCurrencyMeta } from '../lib/currency'

const ROW_1_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/collections/postcards', label: 'Postcards' },
  { to: '/collections/notebooks', label: 'Notebooks' },
  { to: '/collections/stickers', label: 'Stickers' },
  { to: '/collections/totebags', label: 'Totebags' },
]

const ROW_2_LINK = { to: '/collections/bookmarks', label: 'Bookmarks' }
const ROW_3_LINK = {
  to: '/mail-club',
  label: 'CHILDHOOD NOSTALGIA MONTHLY MAIL CLUB',
}

function linkClasses({ isActive }) {
  return `text-[13.5px] leading-snug transition-colors whitespace-nowrap ${
    isActive
      ? 'text-ink underline underline-offset-4 decoration-[1px]'
      : 'text-[#5a504d] hover:text-ink hover:underline underline-offset-4 decoration-[1px]'
  }`
}

export function Header() {
  const { cartCount, setIsCartOpen, setIsAuthOpen, setIsSearchOpen, currency, setCurrency, user } =
    useStore()
  const [currencyOpen, setCurrencyOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const dropdownRef = useRef(null)
  const activeCurrency = getCurrencyMeta(currency)

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCurrencyOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  return (
    <header className="w-full bg-blush border-b border-[#efe2e1]">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-5 md:py-6">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* LEFT: 3-row stacked navigation matching the exact reference screenshots */}
          <div className="flex items-center">
            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-ink hover:opacity-70 transition-opacity"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <nav aria-label="Primary navigation" className="hidden lg:flex flex-col gap-2">
              <div className="flex items-center gap-5">
                {ROW_1_LINKS.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClasses}>
                    {item.label}
                  </NavLink>
                ))}
              </div>
              <div>
                <NavLink to={ROW_2_LINK.to} className={linkClasses}>
                  {ROW_2_LINK.label}
                </NavLink>
              </div>
              <div>
                <NavLink
                  to={ROW_3_LINK.to}
                  className={({ isActive }) =>
                    `text-[12.5px] tracking-[0.02em] leading-snug transition-colors whitespace-nowrap ${
                      isActive
                        ? 'text-ink underline underline-offset-4 decoration-[1px]'
                        : 'text-[#5a504d] hover:text-ink underline underline-offset-4 decoration-[1px]'
                    }`
                  }
                >
                  {ROW_3_LINK.label}
                </NavLink>
              </div>
            </nav>
          </div>

          {/* CENTER: Square Orange Boy illustration logo */}
          <Link
            to="/"
            className="flex items-center justify-center shrink-0 focus:outline-none group"
            aria-label="The Orange boy memory shop — Home"
          >
            <div className="w-[58px] h-[58px] sm:w-[64px] sm:h-[64px] bg-white overflow-hidden flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.03]">
              <img
                src="/images/logo.png"
                alt="The Orange boy memory shop"
                className="w-full h-full object-contain"
              />
            </div>
          </Link>

          {/* RIGHT: Currency selector, Search, Account, Cart bag with count */}
          <div className="flex items-center justify-end gap-3.5 sm:gap-4.5">
            {/* Country / Currency dropdown */}
            <div className="relative hidden sm:block" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setCurrencyOpen((v) => !v)}
                className="flex items-center gap-1.5 text-[13px] text-[#3f3633] hover:text-ink transition-colors whitespace-nowrap"
                aria-expanded={currencyOpen}
              >
                <span>
                  {activeCurrency.country} | {activeCurrency.code} {activeCurrency.symbol}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${currencyOpen ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>

              {currencyOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white border border-blush-border rounded-lg shadow-lg py-1.5 z-50">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setCurrency(c.code)
                        setCurrencyOpen(false)
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[13px] flex items-center justify-between hover:bg-blush-soft transition-colors ${
                        c.code === currency ? 'text-ink font-medium bg-blush-soft/70' : 'text-ink-soft'
                      }`}
                    >
                      <span>
                        {c.country}
                      </span>
                      <span className="text-ink-muted">
                        {c.code} {c.symbol}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search products"
              className="p-1 text-ink hover:opacity-65 transition-opacity"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.45} />
            </button>

            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              aria-label={user ? 'Account' : 'Sign in'}
              className="p-1 text-ink hover:opacity-65 transition-opacity relative"
              title={user ? user.email : 'Sign in / Create account'}
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.45} />
              {user && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-forest ring-2 ring-blush" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="p-1 text-ink hover:opacity-65 transition-opacity relative"
            >
              <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.45} />
              {cartCount > 0 && (
                <span className="absolute -bottom-0.5 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-forest text-white text-[10px] font-medium flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile slide-out drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[80%] max-w-[320px] bg-blush h-full shadow-2xl p-6 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="font-serif text-lg text-ink">The orange boy shop</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 text-ink"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>
              <nav className="flex flex-col gap-4">
                {[...ROW_1_LINKS, ROW_2_LINK, ROW_3_LINK].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `text-[15px] py-1 border-b border-blush-border/60 ${
                        isActive ? 'text-ink font-medium' : 'text-ink-soft'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="pt-6 border-t border-blush-border space-y-3">
              <label className="block text-xs uppercase tracking-wider text-ink-muted">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-white border border-blush-border rounded-md px-3 py-2 text-sm text-ink"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.country} | {c.code} {c.symbol}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
