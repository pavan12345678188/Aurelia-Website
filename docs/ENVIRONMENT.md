# AURELIA Environment & External Integration Setup

All sensitive keys stay strictly on the server. Never prefix secret credentials with `NEXT_PUBLIC_`.

## 1. Supabase (Auth, PostgreSQL, RLS)

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (required for privileged admin API operations and webhook/order writes)

Apply the database migration in `supabase/migrations/001_initial_schema.sql` using the Supabase SQL Editor or Supabase CLI (`supabase db push`).
To promote an account to administrator:
```sql
update public.profiles set role = 'admin' where email = 'atelier-admin@yourdomain.com';
```

## 2. Razorpay (India Payments)

- `NEXT_PUBLIC_RAZORPAY_KEY_ID` (public checkout key ID)
- `RAZORPAY_KEY_ID` (server order creation)
- `RAZORPAY_KEY_SECRET` (server HMAC-SHA256 signature verification)

Security contract: `/api/razorpay/verify` verifies `HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)` on the server before marking any order as `paid`.

## 3. Groq AI Jewellery Consultant

- `GROQ_API_KEY` (server-side only; used by `/api/ai-consultant`)
- `GROQ_MODEL` (defaults to `llama-3.3-70b-versatile`)

## 4. Cloudinary Media CDN (Optional)

- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
