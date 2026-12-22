import crypto from 'node:crypto'

/**
 * POST /api/razorpay/verify-payment
 * Verifies the HMAC-SHA256 Razorpay signature server-side using RAZORPAY_KEY_SECRET.
 * Optionally updates the matching Supabase order row to status='paid' when
 * SUPABASE_SERVICE_ROLE_KEY and SUPABASE_URL (or VITE_SUPABASE_URL) are configured.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keySecret) {
    return res.status(503).json({
      error: 'RAZORPAY_KEY_SECRET is not configured on the server.',
      code: 'RAZORPAY_NOT_CONFIGURED',
    })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
      supabaseOrderId,
    } = body

    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ error: 'Missing Razorpay payment verification fields.' })
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex')

    const expectedBuf = Buffer.from(expectedSignature, 'utf8')
    const receivedBuf = Buffer.from(String(signature), 'utf8')
    const isValid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf)

    if (!isValid) {
      return res.status(400).json({ verified: false, error: 'Invalid payment signature.' })
    }

    // Optional: mark Supabase order as paid via REST using service role key (bypasses RLS safely on server)
    const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    let supabaseUpdated = false

    if (supabaseUrl && serviceRoleKey && supabaseOrderId) {
      const patchRes = await fetch(
        `${supabaseUrl.replace(/\/$/, '')}/rest/v1/orders?id=eq.${encodeURIComponent(supabaseOrderId)}`,
        {
          method: 'PATCH',
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({
            status: 'paid',
            payment_method: 'razorpay',
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId,
            razorpay_signature: signature,
          }),
        }
      )
      supabaseUpdated = patchRes.ok
    }

    return res.status(200).json({
      verified: true,
      orderId,
      paymentId,
      supabaseUpdated,
    })
  } catch (err) {
    return res.status(500).json({
      verified: false,
      error: err?.message || 'Unexpected error verifying payment.',
    })
  }
}
