import { useState } from 'react'
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2, ShieldCheck, Info } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../lib/currency'
import { getOptimizedImageUrl } from '../lib/cloudinary'
import { createOrder, markOrderPaidLocal } from '../lib/supabase'
import { launchRazorpayCheckout } from '../lib/razorpay'

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotalInr,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    currency,
    user,
    showToast,
  } = useStore()

  const [step, setStep] = useState('bag') // 'bag' | 'checkout' | 'done'
  const [email, setEmail] = useState(user?.email || '')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('India')
  const [placing, setPlacing] = useState(false)
  const [orderResult, setOrderResult] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  if (!isCartOpen) return null

  const close = () => {
    setIsCartOpen(false)
    setTimeout(() => {
      if (step === 'done') setStep('bag')
      setError('')
      setNotice('')
    }, 200)
  }

  const handleCheckout = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')

    if (!email.trim() || !fullName.trim() || !address.trim()) {
      setError('Please complete your name, email, and shipping address.')
      return
    }

    setPlacing(true)
    try {
      const items = cart.map((i) => ({
        slug: i.product.slug,
        title: i.product.title,
        qty: i.quantity,
        unit_price_inr: i.product.priceInr,
      }))

      // 1. Save pending order record in Supabase (or localStorage when unconfigured)
      const created = await createOrder({
        email: email.trim(),
        currency,
        totalAmount: cartSubtotalInr,
        items,
        shippingAddress: { fullName, phone, address, city, country },
        userId: user?.id || null,
        paymentMethod: 'razorpay',
      })

      // 2. Create server-side Razorpay order & open Razorpay Checkout modal
      const rzpResult = await launchRazorpayCheckout({
        amountInr: cartSubtotalInr,
        currency,
        description: `${cartCount} ${cartCount === 1 ? 'item' : 'items'} from The Orange boy memory shop`,
        orderType: 'store_order',
        receipt: String(created.order.id),
        supabaseOrderId: created.source === 'supabase' ? created.order.id : undefined,
        customer: {
          name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city: city.trim(),
          country: country.trim(),
        },
      })

      if (rzpResult.status === 'dismissed') {
        setNotice('Razorpay checkout was closed before payment. Your bag is still saved.')
        return
      }

      if (rzpResult.status === 'unconfigured') {
        setOrderResult({
          ...created,
          paymentStatus: 'pending_config',
          configMessage: rzpResult.message,
        })
        await clearCart()
        setStep('done')
        showToast('Order saved! Add Razorpay keys on Vercel to accept live payments.')
        return
      }

      // 3. Payment verified by /api/razorpay/verify-payment!
      if (created.source === 'local') {
        markOrderPaidLocal(created.order.id, {
          razorpayOrderId: rzpResult.razorpayOrderId,
          razorpayPaymentId: rzpResult.paymentId,
        })
      }

      setOrderResult({
        ...created,
        paymentStatus: 'paid',
        paymentId: rzpResult.paymentId,
        razorpayOrderId: rzpResult.razorpayOrderId,
      })
      await clearCart()
      setStep('done')
      showToast('Payment confirmed via Razorpay! Thank you for your order.')
    } catch (err) {
      setError(err.message || 'Could not complete payment. Please try again.')
    } finally {
      setPlacing(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div className="fixed inset-0 bg-black/35 backdrop-blur-[1px]" onClick={close} />
      <aside className="relative w-full max-w-[420px] bg-blush h-full shadow-2xl flex flex-col z-10 border-l border-blush-border">
        {/* Header */}
        <div className="px-6 py-5 border-b border-blush-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-[24px] font-normal text-ink">Your bag</h2>
            <span className="text-sm text-ink-muted">({cartCount})</span>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close bag"
            className="p-1.5 text-ink hover:opacity-65 transition-opacity"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        {step === 'done' ? (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
            {orderResult?.paymentStatus === 'paid' ? (
              <>
                <CheckCircle2 className="w-12 h-12 text-forest mb-4" strokeWidth={1.4} />
                <h3 className="font-serif text-2xl text-ink">Payment successful!</h3>
                <p className="mt-2 text-sm text-ink-soft max-w-xs leading-relaxed">
                  Your order{' '}
                  <span className="font-medium text-ink">
                    #{orderResult?.order?.id?.toString().slice(0, 8)}
                  </span>{' '}
                  is paid via Razorpay. Please expect your order to be shipped after a week.
                </p>
                {orderResult?.paymentId && (
                  <p className="mt-3 text-[12px] bg-white border border-blush-border rounded-[6px] px-3 py-1.5 text-ink-soft font-mono">
                    Payment ID: {orderResult.paymentId}
                  </p>
                )}
              </>
            ) : (
              <>
                <Info className="w-12 h-12 text-orangeboy mb-4" strokeWidth={1.4} />
                <h3 className="font-serif text-2xl text-ink">Order saved (pending payment)</h3>
                <p className="mt-2 text-sm text-ink-soft max-w-xs leading-relaxed">
                  Order{' '}
                  <span className="font-medium text-ink">
                    #{orderResult?.order?.id?.toString().slice(0, 8)}
                  </span>{' '}
                  has been saved.{' '}
                  {orderResult?.configMessage ||
                    'Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on Vercel to enable live Razorpay Checkout.'}
                </p>
              </>
            )}
            <button
              type="button"
              onClick={close}
              className="mt-6 px-6 h-11 rounded-[8px] bg-forest text-[#f5f1eb] text-sm hover:bg-forest-light transition-colors"
            >
              Continue browsing
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
            <ShoppingBag className="w-11 h-11 text-ink-muted/60 mb-3" strokeWidth={1.2} />
            <p className="font-serif text-xl text-ink">Your bag is currently empty</p>
            <p className="mt-1.5 text-sm text-ink-soft">
              Explore handmade bookmarks, postcards, notebooks, stickers and tote bags.
            </p>
            <button
              type="button"
              onClick={close}
              className="mt-6 px-6 h-10 rounded-[8px] border border-[#4e4542] text-sm text-ink hover:bg-forest hover:text-white transition-colors"
            >
              Start shopping
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form onSubmit={handleCheckout} className="flex-1 overflow-y-auto p-6 space-y-3.5">
            <button
              type="button"
              onClick={() => {
                setStep('bag')
                setError('')
                setNotice('')
              }}
              className="text-xs underline underline-offset-4 text-ink-soft hover:text-ink"
            >
              ← Back to bag
            </button>
            <h3 className="font-serif text-xl text-ink">Shipping details</h3>
            <div>
              <label className="block text-xs text-ink-soft mb-1">Full name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-ink-soft mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="block text-xs text-ink-soft mb-1">Phone (for UPI / updates)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-ink-soft mb-1">Street address</label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-ink-soft mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="block text-xs text-ink-soft mb-1">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <div className="text-[12px] text-ink-soft bg-blush-soft border border-blush-border rounded-[8px] p-3 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-forest shrink-0 mt-0.5" strokeWidth={1.6} />
              <span>
                Secured by <strong>Razorpay</strong> — pay via UPI, Credit/Debit Cards, Netbanking,
                Wallets, or international cards. Orders ship within a week.
              </span>
            </div>

            {notice && (
              <p className="text-xs text-ink-soft bg-white border border-blush-border rounded-[8px] px-3 py-2">
                {notice}
              </p>
            )}
            {error && <p className="text-xs text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={placing}
              className="w-full h-11 rounded-[8px] bg-forest text-[#f7f3ee] text-sm font-medium hover:bg-forest-light transition-colors disabled:opacity-50"
            >
              {placing
                ? 'Opening Razorpay…'
                : `Pay with Razorpay · ${formatPrice(cartSubtotalInr, currency)}`}
            </button>
          </form>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.map(({ product, quantity, lineTotalInr }) => (
                <div
                  key={product.id}
                  className="flex gap-3.5 pb-4 border-b border-blush-border/80 last:border-b-0"
                >
                  <img
                    src={getOptimizedImageUrl(product.image, {
                      publicId: product.cloudinaryPublicId,
                      width: 220,
                      height: 275,
                      crop: 'fill',
                    })}
                    alt={product.title}
                    className="w-[74px] h-[92px] object-cover rounded-[8px] border border-blush-border shrink-0 bg-white"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[13.5px] leading-snug text-ink">{product.title}</p>
                      <p className="text-[13px] text-ink-soft mt-0.5 tabular-nums">
                        {formatPrice(product.priceInr, currency)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="inline-flex items-center border border-[#d6c9c7] rounded-[6px] bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-ink hover:bg-blush-soft"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-[12.5px] tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-ink hover:bg-blush-soft"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[13px] font-medium text-ink tabular-nums">
                          {formatPrice(lineTotalInr, currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label="Remove item"
                          className="text-ink-muted hover:text-ink transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-6 py-5 border-t border-blush-border bg-blush-soft/70 space-y-3">
              <div className="flex items-center justify-between text-ink">
                <span className="text-sm">Subtotal</span>
                <span className="font-serif text-[20px] tabular-nums">
                  {formatPrice(cartSubtotalInr, currency)}
                </span>
              </div>
              <p className="text-[11.5px] text-ink-soft">
                Secure checkout via Razorpay (UPI, Cards & Netbanking). Ships within a week.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEmail(user?.email || email)
                  setStep('checkout')
                }}
                className="w-full h-11 rounded-[8px] bg-forest text-[#f7f3ee] text-[14px] hover:bg-forest-light transition-colors"
              >
                Check out
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
