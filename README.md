# The Orange boy memory shop

A storefront replicating the visual layout and typography of the reference screenshots using:

- **Frontend:** React (Vite) + Tailwind CSS
- **Hosting:** Vercel (`vercel.json` included for SPA routing + `/api/razorpay/*` serverless functions + asset caching)
- **Payments:** Razorpay Checkout (`src/lib/razorpay.js` + `api/razorpay/create-order.js` + `api/razorpay/verify-payment.js`)
- **Database & Auth:** Supabase (Free tier) — schema in `supabase/schema.sql`
- **Image Optimization:** Cloudinary (Free tier) — helper in `src/lib/cloudinary.js`

All 16 original artwork photos from the provided Google Drive folder are optimized and stored in `public/images/` so the storefront runs out-of-the-box with zero broken images.

## 1. Local development

```bash
npm install
npm run dev
```

*(To test live Razorpay serverless endpoints locally, run `npx vercel dev` with your `.env` configured.)*

## 2. Supabase setup (Free tier)

1. Create a project at [supabase.com](https://supabase.com/dashboard).
2. Open **SQL Editor**, paste and run `supabase/schema.sql`.
3. Paste and run `supabase/seed_products.sql` to populate all 39 products.
4. Copy your **Project URL** and **anon public key** from **Settings → API** into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   # Optional server-only key on Vercel to mark orders paid in /api/razorpay/verify-payment:
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
5. Enable Email/Password auth under **Authentication → Providers**.

## 3. Razorpay payment gateway setup

1. Sign up at [dashboard.razorpay.com](https://dashboard.razorpay.com/) and switch to **Test Mode** while testing.
2. Go to **Account & Settings → API Keys → Generate Key** to get your `Key Id` (`rzp_test_...`) and `Key Secret`.
3. Add these environment variables (both in `.env` for local `vercel dev` and in **Vercel → Project Settings → Environment Variables**):
   ```env
   VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
   RAZORPAY_KEY_ID=rzp_test_your_key_id
   RAZORPAY_KEY_SECRET=your_key_secret
   ```
   > **Security note:** Never prefix `RAZORPAY_KEY_SECRET` with `VITE_`. Only the server-side Vercel functions (`api/razorpay/create-order.js` and `api/razorpay/verify-payment.js`) read it to create orders and verify HMAC-SHA256 payment signatures.
4. Once ready for live payments, swap `rzp_test_*` keys for `rzp_live_*` keys in Vercel and redeploy.

## 4. Cloudinary setup (Free tier)

1. Create a free account at [cloudinary.com](https://console.cloudinary.com).
2. Upload the images from `public/images/` into a folder named `orange-boy-shop`.
3. Add your cloud name to `.env`:
   ```env
   VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
   VITE_CLOUDINARY_FOLDER=orange-boy-shop
   ```

## 5. Deploy to Vercel

1. Push this directory to a GitHub repository.
2. Import the repository at [vercel.com/new](https://vercel.com/new) (Framework Preset: **Vite**).
3. Add your `VITE_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_CLOUDINARY_*`, `VITE_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` variables in Vercel Project Settings.
4. Click **Deploy**.
