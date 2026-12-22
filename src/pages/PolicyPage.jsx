import { useParams, Link } from 'react-router-dom'

const POLICIES = {
  shipping: {
    title: 'Shipping policy',
    body: [
      'Every order from The Orange boy memory shop is carefully hand-packed in small batches. Please expect your order to be shipped after a week of placing your order.',
      'Payments are processed securely via Razorpay (supporting UPI, Credit/Debit Cards, Netbanking, Wallets, and international cards). Tracking details are sent via email once your parcel leaves our studio.',
    ],
  },
  refund: {
    title: 'Refund policy',
    body: [
      'Because art prints, bookmarks, and pre-order canvas tote bags are produced in small limited runs, all sales are generally final.',
      'If your parcel arrives damaged in transit, please write to us with an unboxing photo within 5 days of delivery and we will gladly arrange a replacement.',
    ],
  },
  privacy: {
    title: 'Privacy policy',
    body: [
      'We only collect the information required to process your orders, sync your cart when you sign in, and send newsletter updates you explicitly opt into.',
      'Authentication and database storage are powered securely by Supabase, and we never sell or rent your personal details.',
    ],
  },
  terms: {
    title: 'Terms of service',
    body: [
      'All artwork, illustrations, photographs, and written stories on this site belong to The Orange boy memory shop and may not be reproduced or resold without written permission.',
      'Prices and product availability may change between small-batch restocks.',
    ],
  },
  contact: {
    title: 'Contact information',
    body: [
      'For order questions, wholesale inquiries, or just to share a picture of your tiny treasures in their new home, email us at hello@theorangeboyshop.example.',
      'Studio hours: Monday to Friday, 10:00 AM – 6:00 PM IST.',
    ],
  },
}

export function PolicyPage() {
  const { type } = useParams()
  const policy = POLICIES[type] || POLICIES.contact

  return (
    <main className="max-w-[720px] mx-auto px-5 sm:px-8 pt-12 pb-20 min-h-[60vh]">
      <h1 className="font-serif text-[38px] font-normal text-ink">{policy.title}</h1>
      <div className="mt-6 space-y-4 text-[15px] leading-[1.75] text-[#554c49]">
        {policy.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <Link
        to="/"
        className="mt-10 inline-flex items-center px-5 h-10 rounded-[8px] border border-[#4e4542] text-sm text-ink hover:bg-forest hover:text-white transition-colors"
      >
        ← Return home
      </Link>
    </main>
  )
}
