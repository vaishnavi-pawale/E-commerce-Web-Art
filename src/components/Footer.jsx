import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { subscribeNewsletter } from '../lib/supabase'
import { CURRENCIES, getCurrencyMeta } from '../lib/currency'

export function Footer() {
  const { currency, setCurrency, showToast } = useStore()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [regionOpen, setRegionOpen] = useState(false)
  const regionRef = useRef(null)
  const activeCurrency = getCurrencyMeta(currency)

  useEffect(() => {
    const close = (e) => {
      if (regionRef.current && !regionRef.current.contains(e.target)) {
        setRegionOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const handleSubscribe = async (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitting(true)
    setFeedback(null)
    try {
      const res = await subscribeNewsletter(email)
      if (res.status === 'already_subscribed') {
        setFeedback({ type: 'info', text: 'You are already part of the orange boy newsletter.' })
      } else {
        setFeedback({ type: 'ok', text: 'Thank you for subscribing! Check your inbox soon.' })
        showToast('Welcome to the orange boy newsletter!')
      }
      setEmail('')
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Could not subscribe right now.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <footer className="bg-forest text-[#f2eee8] mt-16">
      {/* Newsletter section */}
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 pt-14 pb-12 text-center">
        <h2 className="font-serif text-[28px] sm:text-[32px] font-normal tracking-[0.005em] text-[#f5f1eb]">
          Subscribe to orange boy newsletter
        </h2>
        <p className="mt-2.5 text-[13.5px] text-[#c7cbc5]">
          Be the first to know about new collections and exclusive offers.
        </p>

        <form onSubmit={handleSubscribe} className="mt-7 max-w-[380px] mx-auto">
          <div className="relative flex items-center">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              aria-label="Email address"
              className="w-full h-[46px] bg-transparent border border-[#8f9690] rounded-[8px] pl-4 pr-12 text-[14px] text-[#f5f1eb] placeholder-[#c2c7c0] focus:outline-none focus:border-[#f5f1eb] transition-colors"
            />
            <button
              type="submit"
              disabled={submitting}
              aria-label="Subscribe"
              className="absolute right-0 top-0 h-[46px] w-[44px] flex items-center justify-center text-[#f5f1eb] hover:opacity-70 transition-opacity disabled:opacity-40"
            >
              <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>
          {feedback && (
            <p
              className={`mt-2.5 text-[12.5px] ${
                feedback.type === 'error' ? 'text-[#f2b3a8]' : 'text-[#d8e3d6]'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </form>
      </div>

      {/* Subtle divider */}
      <div className="border-t border-white/10">
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
          {/* Country / region selector */}
          <div ref={regionRef}>
            <p className="text-[12px] text-[#c7cbc5] mb-2">Country/region</p>
            <div className="relative inline-block">
              <button
                type="button"
                onClick={() => setRegionOpen((v) => !v)}
                aria-expanded={regionOpen}
                aria-label="Select country and currency"
                className="flex items-center gap-4 bg-transparent border border-[#8f9690] rounded-[8px] px-3.5 h-[40px] text-[13px] text-[#f5f1eb] hover:border-[#f5f1eb] transition-colors"
              >
                <span>
                  {activeCurrency.country} | {activeCurrency.code} {activeCurrency.symbol}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#f5f1eb] transition-transform ${regionOpen ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>
              {regionOpen && (
                <div className="absolute left-0 bottom-full mb-2 w-56 bg-forest-light border border-[#5f6760] rounded-[8px] shadow-xl py-1 z-30">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setCurrency(c.code)
                        setRegionOpen(false)
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[13px] flex items-center justify-between hover:bg-white/10 transition-colors ${
                        c.code === currency ? 'text-white font-medium bg-white/10' : 'text-[#d8ddd6]'
                      }`}
                    >
                      <span>{c.country}</span>
                      <span className="text-[#b8bdb7]">
                        {c.code} {c.symbol}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Payment badge (Razorpay secured) */}
          <div className="flex items-center gap-2">
            <div
              className="bg-white rounded-[4px] px-2.5 py-1.5 flex items-center gap-1.5 shadow-sm"
              title="Secure payments powered by Razorpay (UPI, Cards, Netbanking & Wallets)"
            >
              <svg viewBox="0 0 18 18" className="h-[13px] w-[13px]" aria-hidden="true">
                <path d="M10.4 1L4.6 10.6h4.2L7.2 17l6.2-9.8H9.2L10.4 1z" fill="#3395FF" />
                <path d="M10.4 1L9.2 7.2H13.4L7.2 17l1.6-6.4H4.6z" fill="#072654" opacity="0.25" />
              </svg>
              <span className="text-[11.5px] font-bold tracking-[-0.01em] text-[#072654] leading-none">
                Razorpay
              </span>
            </div>
            <div
              className="bg-white rounded-[4px] px-2.5 py-1.5 flex items-center justify-center shadow-sm"
              title="UPI & International cards supported"
            >
              <span className="text-[11px] font-semibold tracking-[0.02em] text-[#2c322e] leading-none">
                UPI · Cards
              </span>
            </div>
          </div>
        </div>

        {/* Bottom legal links bar */}
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 pb-8 pt-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px] text-[#b8bdb7]">
            <span>© 2026, The Orange boy memory shop</span>
            <span>·</span>
            <Link to="/collections/postcards" className="hover:text-white transition-colors">
              Postcards
            </Link>
            <span>·</span>
            <Link to="/collections/notebooks" className="hover:text-white transition-colors">
              Notebooks
            </Link>
            <span>·</span>
            <Link to="/policy/refund" className="hover:text-white transition-colors">
              Refund policy
            </Link>
            <span>·</span>
            <Link to="/policy/privacy" className="hover:text-white transition-colors">
              Privacy policy
            </Link>
            <span>·</span>
            <Link to="/policy/terms" className="hover:text-white transition-colors">
              Terms of service
            </Link>
            <span>·</span>
            <Link to="/policy/shipping" className="hover:text-white transition-colors">
              Shipping policy
            </Link>
            <span>·</span>
            <Link to="/policy/contact" className="hover:text-white transition-colors">
              Contact information
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
