import crypto from 'node:crypto'

const SUPPORTED_CURRENCIES = new Set(['INR', 'USD', 'GBP', 'EUR', 'CAD', 'AUD'])

const INR_RATES = {
  INR: 1,
  USD: 0.0119,
  GBP: 0.0094,
  EUR: 0.011,
  CAD: 0.0165,
  AUD: 0.0182,
}

/**
 * POST /api/razorpay/create-order
 * Creates a Razorpay order server-side so RAZORPAY_KEY_SECRET is never exposed to the browser.
 *
 * Required Vercel env vars:
 *   RAZORPAY_KEY_ID
 *   RAZORPAY_KEY_SECRET
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const keyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET

  if (!keyId || !keySecret) {
    return res.status(503).json({
      error: 'Razorpay is not configured on the server yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to your environment variables.',
      code: 'RAZORPAY_NOT_CONFIGURED',
    })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const amountInr = Number(body.amountInr)
    const requestedCurrency = String(body.currency || 'INR').toUpperCase()
    const currency = SUPPORTED_CURRENCIES.has(requestedCurrency) ? requestedCurrency : 'INR'
    const receipt = String(body.receipt || `ob_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`).slice(0, 40)

    if (!Number.isFinite(amountInr) || amountInr <= 0) {
      return res.status(400).json({ error: 'Invalid order amount.' })
    }

    // Convert INR amount to target currency, then to smallest subunit (paise / cents)
    const converted = amountInr * (INR_RATES[currency] || 1)
    const amountSubunits = Math.round(converted * 100)

    if (amountSubunits < 100) {
      return res.status(400).json({ error: 'Order amount is below Razorpay minimum.' })
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64')
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountSubunits,
        currency,
        receipt,
        notes: {
          shop: 'The Orange boy memory shop',
          customer_email: String(body.email || '').slice(0, 120),
          order_type: String(body.orderType || 'store_order').slice(0, 40),
        },
      }),
    })

    const data = await rzpRes.json()
    if (!rzpRes.ok) {
      return res.status(rzpRes.status).json({
        error: data?.error?.description || 'Failed to create Razorpay order.',
        code: data?.error?.code || 'RAZORPAY_ORDER_FAILED',
      })
    }

    return res.status(200).json({
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      receipt: data.receipt,
      keyId,
    })
  } catch (err) {
    return res.status(500).json({
      error: err?.message || 'Unexpected error creating Razorpay order.',
    })
  }
}
