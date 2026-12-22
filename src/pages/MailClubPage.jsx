import { useState } from 'react'
import { Mail, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { submitMailClubSignup } from '../lib/supabase'
import { launchRazorpayCheckout } from '../lib/razorpay'
import { formatPrice } from '../lib/currency'
import { getOptimizedImageUrl } from '../lib/cloudinary'

const TIERS = [
  {
    id: 'monthly',
    name: 'India Monthly Letter',
    priceInr: 499,
    period: '/ month',
    perks: [
      '1 original 350 GSM gouache art postcard',
      '1 mini vinyl sticker sheet',
      '1 folded story letter from Orange Boy',
      'Stamped & mailed in a keepsake kraft envelope',
    ],
  },
  {
    id: 'international',
    name: 'International Monthly Letter',
    priceInr: 950,
    period: '/ month',
    perks: [
      'Everything in the monthly keepsake envelope',
      'Tracked airmail shipping worldwide',
      'Bonus hand-cut miniature bookmark',
      'Pay easily with Razorpay international cards',
    ],
  },
]

export function MailClubPage() {
  const { currency, user, showToast } = useStore()
  const [selectedTier, setSelectedTier] = useState('monthly')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState(user?.email || '')
  const [country, setCountry] = useState('India')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [paymentInfo, setPaymentInfo] = useState(null)
  const [error, setError] = useState('')

  const activeTier = TIERS.find((t) => t.id === selectedTier) || TIERS[0]

  const handleJoin = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const rzp = await launchRazorpayCheckout({
        amountInr: activeTier.priceInr,
        currency,
        description: `Mail Club — ${activeTier.name}`,
        orderType: 'mail_club',
        customer: {
          name: fullName.trim(),
          email: email.trim(),
          country: country.trim(),
        },
      })

      if (rzp.status === 'dismissed') {
        setError('Payment window was closed. No charge was made.')
        return
      }

      const paymentStatus = rzp.status === 'paid' ? 'paid' : 'pending_payment'
      await submitMailClubSignup({
        email,
        fullName,
        tier: selectedTier,
        country,
        userId: user?.id || null,
        paymentStatus,
        razorpayOrderId: rzp.razorpayOrderId || null,
        razorpayPaymentId: rzp.paymentId || null,
      })

      setPaymentInfo(rzp)
      setDone(true)
      showToast(
        rzp.status === 'paid'
          ? 'Payment verified! Welcome to the Monthly Mail Club.'
          : 'Welcome to the Childhood Nostalgia Monthly Mail Club!'
      )
    } catch (err) {
      setError(err.message || 'Could not complete signup. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 pt-10 sm:pt-14 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 text-[11.5px] uppercase tracking-[0.14em] text-ink-muted">
            <Mail className="w-3.5 h-3.5" strokeWidth={1.6} />
            Monthly Snail Mail Subscription
          </div>
          <h1 className="font-serif text-[36px] sm:text-[46px] font-normal leading-[1.12] text-ink">
            Childhood Nostalgia Monthly Mail Club
          </h1>
          <p className="text-[15px] leading-[1.7] text-[#554c49]">
            A slow, tangible surprise waiting in your postbox once a month. Every envelope is packed
            with original gouache prints, little stickers, and quiet reflections inspired by home,
            warm evenings, and peeling oranges together.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            {TIERS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTier(tier.id)}
                className={`text-left p-4 rounded-[10px] border transition-all ${
                  selectedTier === tier.id
                    ? 'border-forest bg-white shadow-sm'
                    : 'border-blush-border bg-[#fff7f7] hover:border-[#c9b7b5]'
                }`}
              >
                <p className="font-serif text-[18px] text-ink">{tier.name}</p>
                <p className="mt-1 text-[15px] font-medium text-ink tabular-nums">
                  {formatPrice(tier.priceInr, currency)}{' '}
                  <span className="text-[12px] font-normal text-ink-muted">{tier.period}</span>
                </p>
                <ul className="mt-3 space-y-1.5 text-[12px] text-ink-soft">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-1.5">
                      <Sparkles className="w-3 h-3 text-orangeboy shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="grid grid-cols-2 gap-3.5">
            <img
              src={getOptimizedImageUrl('/images/daisy-kraft-bottle.jpg', { width: 600 })}
              alt="Kraft daisy painting and painted green bottle"
              className="w-full h-[220px] sm:h-[260px] object-cover rounded-[12px] border border-blush-border"
            />
            <img
              src={getOptimizedImageUrl('/images/lotus-woman-angled.jpg', { width: 600 })}
              alt="Ink lotus woman illustration with golden sun"
              className="w-full h-[220px] sm:h-[260px] object-cover rounded-[12px] border border-blush-border"
            />
          </div>

          <div className="bg-[#fff7f7] border border-blush-border rounded-[12px] p-6 sm:p-7">
            {done ? (
              <div className="text-center py-6">
                <CheckCircle2 className="w-11 h-11 text-forest mx-auto mb-3" strokeWidth={1.4} />
                <h2 className="font-serif text-2xl text-ink">
                  {paymentInfo?.status === 'paid'
                    ? 'Subscription confirmed!'
                    : 'You’re on the next dispatch list!'}
                </h2>
                <p className="mt-2 text-sm text-ink-soft">
                  {paymentInfo?.status === 'paid'
                    ? `Your Razorpay payment (${paymentInfo.paymentId}) is verified. We’ll send dispatch updates to ${email}.`
                    : `We’ll email you at ${email} with this month’s envelope theme and Razorpay payment link.`}
                </p>
              </div>
            ) : (
              <form onSubmit={handleJoin} className="space-y-4">
                <h2 className="font-serif text-[26px] font-normal text-ink">
                  Reserve your next envelope
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-ink-soft mb-1">Full name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-ink-soft mb-1">Country</label>
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-ink-soft mb-1">Email address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
                  />
                </div>
                <p className="text-[12px] text-ink-soft flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-forest shrink-0" strokeWidth={1.6} />
                  <span>Secured by Razorpay — UPI, Cards & International payments accepted.</span>
                </p>
                {error && <p className="text-xs text-red-700">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-[8px] bg-forest text-[#f7f3ee] text-sm hover:bg-forest-light transition-colors disabled:opacity-50"
                >
                  {submitting
                    ? 'Opening Razorpay…'
                    : `Pay with Razorpay & join · ${formatPrice(activeTier.priceInr, currency)}`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
