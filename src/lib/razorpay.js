/**
 * Razorpay Checkout Integration Helper
 *
 * Security model:
 * - Only the PUBLIC Key ID (VITE_RAZORPAY_KEY_ID) is ever used in the browser.
 * - Order creation & HMAC-SHA256 signature verification run on Vercel serverless
 *   endpoints (/api/razorpay/create-order & /api/razorpay/verify-payment).
 * - When running locally without Vercel env vars configured, callers receive a
 *   clean `{ mode: 'unconfigured' }` error message so the UI stays helpful.
 */

const RAZORPAY_SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js'

export const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID || ''

export const isRazorpayConfigured = Boolean(
  razorpayKeyId && !razorpayKeyId.includes('your_razorpay_key_id')
)

let scriptPromise = null

export function loadRazorpayScript() {
  if (typeof window === 'undefined') return Promise.resolve(false)
  if (window.Razorpay) return Promise.resolve(true)
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise((resolve) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_SRC}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve(true))
      existing.addEventListener('error', () => resolve(false))
      return
    }
    const script = document.createElement('script')
    script.src = RAZORPAY_SCRIPT_SRC
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

  return scriptPromise
}

/**
 * Create a server-side Razorpay order, open the branded Razorpay Checkout modal,
 * and verify the signature on the server once paid.
 *
 * @returns {Promise<{
 *   status: 'paid' | 'dismissed' | 'unconfigured',
 *   paymentId?: string,
 *   razorpayOrderId?: string,
 *   signature?: string,
 *   amount?: number,
 *   currency?: string,
 *   message?: string
 * }>}
 */
export async function launchRazorpayCheckout({
  amountInr,
  currency = 'INR',
  description = 'The Orange boy memory shop order',
  orderType = 'store_order',
  receipt,
  supabaseOrderId,
  customer = {},
}) {
  // 1. Create order server-side via Vercel serverless route
  let createRes
  try {
    createRes = await fetch('/api/razorpay/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amountInr,
        currency,
        email: customer.email,
        receipt,
        orderType,
      }),
    })
  } catch {
    return {
      status: 'unconfigured',
      message:
        'Razorpay serverless API (/api/razorpay/create-order) is unreachable. Deploy on Vercel or run `vercel dev` with RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET set.',
    }
  }

  const contentType = createRes.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    return {
      status: 'unconfigured',
      message:
        'Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET and run with Vercel (`vercel dev` or deploy to Vercel) to activate live Razorpay Checkout.',
    }
  }

  const orderData = await createRes.json()
  if (!createRes.ok) {
    if (orderData.code === 'RAZORPAY_NOT_CONFIGURED') {
      return { status: 'unconfigured', message: orderData.error }
    }
    throw new Error(orderData.error || 'Could not initialize Razorpay order.')
  }

  // 2. Load Razorpay Checkout JS SDK
  const loaded = await loadRazorpayScript()
  if (!loaded || !window.Razorpay) {
    throw new Error('Failed to load Razorpay Checkout SDK. Please check your connection.')
  }

  // 3. Open Razorpay Checkout modal styled to match The Orange boy memory shop
  return new Promise((resolve, reject) => {
    const options = {
      key: orderData.keyId || razorpayKeyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'The Orange boy memory shop',
      description,
      image: `${window.location.origin}/images/logo.png`,
      order_id: orderData.orderId,
      prefill: {
        name: customer.name || '',
        email: customer.email || '',
        contact: customer.phone || '',
      },
      notes: {
        shop: 'The Orange boy memory shop',
        order_type: orderType,
        shipping_city: customer.city || '',
        shipping_country: customer.country || 'India',
      },
      theme: {
        color: '#2c322e',
        backdrop_color: 'rgba(44, 50, 46, 0.55)',
      },
      modal: {
        ondismiss: () => resolve({ status: 'dismissed' }),
      },
      handler: async (response) => {
        try {
          const verifyRes = await fetch('/api/razorpay/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              supabaseOrderId,
            }),
          })
          const verifyData = await verifyRes.json()
          if (!verifyRes.ok || !verifyData.verified) {
            throw new Error(verifyData.error || 'Payment signature verification failed.')
          }
          resolve({
            status: 'paid',
            paymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
            signature: response.razorpay_signature,
            amount: orderData.amount,
            currency: orderData.currency,
          })
        } catch (err) {
          reject(err)
        }
      },
    }

    const rzp = new window.Razorpay(options)
    rzp.on('payment.failed', (resp) => {
      reject(new Error(resp?.error?.description || 'Payment failed. Please try again.'))
    })
    rzp.open()
  })
}
