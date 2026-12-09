# Ashrama Care — Full-Stack Donation & Community Support Platform

A full-stack donation, campaign, volunteer, gallery, and transparency platform built for a residential children's home supporting **25 children**.

## Tech Stack
- **Frontend**: Next.js (App Router, JavaScript), React, Tailwind CSS, Lucide React, Framer Motion
- **Backend & Database**: Next.js Server API Routes, Zod Validation, Supabase PostgreSQL (with Row Level Security), Supabase Auth, Supabase Storage
- **Payments**: Razorpay (UPI, Google Pay, PhonePe, Cards, Net Banking) with server-side HMAC verification and idempotent webhook processing
- **Deployment**: Vercel

## Quick Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and supply your Supabase & Razorpay keys:
```bash
cp .env.example .env.local
```

### 3. Setup Supabase Database & Storage
1. Create a Supabase project.
2. Open the SQL Editor and run `supabase/migrations/001_initial_schema.sql`.
3. Create an admin user in **Supabase Authentication > Users**.
4. Promote that user to administrator by inserting their UUID into `public.profiles`:
```sql
INSERT INTO public.profiles (id, email, full_name, role)
VALUES ('<AUTH_USER_UUID>', 'admin@yourdomain.org', 'Ashrama Administrator', 'super_admin');
```

### 4. Configure Razorpay (Test Mode First)
1. Generate `rzp_test_...` API Key ID & Secret in the Razorpay Dashboard.
2. Add a webhook pointing to `https://your-domain.com/api/webhooks/razorpay` subscribed to:
   - `payment.captured`
   - `order.paid`
   - `payment.failed`
3. Copy the webhook signing secret to `RAZORPAY_WEBHOOK_SECRET`.

### 5. Run Locally & Test
```bash
npm run dev
```
Run unit tests:
```bash
node --test tests/verify-security-and-logic.test.mjs
```
