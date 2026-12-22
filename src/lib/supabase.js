import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

/**
 * Subscribe an email to the Orange Boy newsletter.
 * Falls back to localStorage when Supabase env vars are not yet configured.
 */
export async function subscribeNewsletter(email) {
  const cleanEmail = email.trim().toLowerCase()
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.')
  }

  if (supabase) {
    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert({ email: cleanEmail })
    if (error && error.code !== '23505') {
      throw new Error(error.message)
    }
    return { status: error?.code === '23505' ? 'already_subscribed' : 'subscribed', source: 'supabase' }
  }

  const key = 'ob_newsletter_emails'
  const existing = JSON.parse(localStorage.getItem(key) || '[]')
  if (existing.includes(cleanEmail)) {
    return { status: 'already_subscribed', source: 'local' }
  }
  localStorage.setItem(key, JSON.stringify([...existing, cleanEmail]))
  return { status: 'subscribed', source: 'local' }
}

/**
 * Fetch products from Supabase (if configured and populated), otherwise return null
 * so the caller gracefully falls back to bundled catalog seed data.
 */
export async function fetchProductsFromSupabase() {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error || !data || data.length === 0) return null
  return data.map((row) => ({
    id: row.slug || row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    priceInr: Number(row.price_inr),
    compareAtInr: row.compare_at_inr ? Number(row.compare_at_inr) : null,
    description: row.description || '',
    details: Array.isArray(row.details) ? row.details : [],
    image: row.image_url,
    cloudinaryPublicId: row.cloudinary_public_id || null,
    gallery: Array.isArray(row.gallery_urls) ? row.gallery_urls : [],
    inStock: Boolean(row.in_stock),
    isPreorder: Boolean(row.is_preorder),
    isFeatured: Boolean(row.is_featured),
    sortOrder: row.sort_order ?? 0,
    salesCount: row.sales_count ?? 0,
  }))
}

/**
 * Save a Mail Club interest/signup.
 */
export async function submitMailClubSignup({
  email,
  fullName,
  tier,
  country,
  userId,
  paymentStatus = 'pending_payment',
  razorpayOrderId = null,
  razorpayPaymentId = null,
}) {
  if (supabase) {
    const { error } = await supabase.from('mail_club_signups').insert({
      email: email.trim().toLowerCase(),
      full_name: fullName?.trim() || null,
      tier: tier || 'monthly',
      country: country || 'India',
      user_id: userId || null,
      payment_status: paymentStatus,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
    })
    if (error) throw new Error(error.message)
    return { ok: true, source: 'supabase' }
  }

  const key = 'ob_mail_club_signups'
  const existing = JSON.parse(localStorage.getItem(key) || '[]')
  existing.push({
    email,
    fullName,
    tier,
    country,
    paymentStatus,
    razorpayOrderId,
    razorpayPaymentId,
    createdAt: new Date().toISOString(),
  })
  localStorage.setItem(key, JSON.stringify(existing))
  return { ok: true, source: 'local' }
}

/**
 * Create an order record (works for logged-in users and guests).
 */
export async function createOrder({
  email,
  currency,
  totalAmount,
  items,
  shippingAddress,
  userId,
  paymentMethod = 'razorpay',
}) {
  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .insert({
        email,
        currency,
        total_amount: totalAmount,
        items,
        shipping_address: shippingAddress,
        user_id: userId || null,
        status: 'pending_payment',
        payment_method: paymentMethod,
      })
      .select()
      .single()
    if (error) throw new Error(error.message)
    return { order: data, source: 'supabase' }
  }

  const order = {
    id: `OB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    email,
    currency,
    total_amount: totalAmount,
    items,
    shipping_address: shippingAddress,
    status: 'pending_payment',
    payment_method: paymentMethod,
    created_at: new Date().toISOString(),
  }
  const key = 'ob_orders'
  const existing = JSON.parse(localStorage.getItem(key) || '[]')
  localStorage.setItem(key, JSON.stringify([order, ...existing]))
  return { order, source: 'local' }
}

/**
 * Update a locally stored order after Razorpay verification (when Supabase is not connected).
 */
export function markOrderPaidLocal(orderId, { razorpayOrderId, razorpayPaymentId }) {
  try {
    const key = 'ob_orders'
    const existing = JSON.parse(localStorage.getItem(key) || '[]')
    const updated = existing.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status: 'paid',
            payment_method: 'razorpay',
            razorpay_order_id: razorpayOrderId,
            razorpay_payment_id: razorpayPaymentId,
          }
        : o
    )
    localStorage.setItem(key, JSON.stringify(updated))
  } catch {
    // ignore storage errors
  }
}
