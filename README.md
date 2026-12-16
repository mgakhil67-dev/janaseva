# JANASEVA — Janaseva Ashrama Full-Stack Platform

Full-stack donation, campaign, volunteer, gallery, transparency, and admin portal built for **Janaseva Ashrama** supporting **25 children**.

## Tech Stack
- **Frontend**: Next.js (App Router, JavaScript), React, Tailwind CSS, Lucide React, Framer Motion
- **Backend & Database**: Next.js Server API Routes, Zod Validation, Supabase PostgreSQL (RLS + Triggers), Supabase Auth, Supabase Storage
- **Payments**: Razorpay (UPI, Google Pay, PhonePe, Cards, Net Banking) with server-side HMAC verification, refund support, and idempotent webhook processing
- **Email Notifications**: Resend (`RESEND_API_KEY`) for donor receipts, volunteer confirmations, contact acknowledgements, and admin alerts
- **Deployment**: Vercel

## Quick Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure Supabase, Razorpay, and Resend keys.
3. Run SQL migrations in Supabase SQL Editor in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_complete_backend_enhancements.sql`
4. Create your first Super Admin user in Supabase Auth → Users, then insert into `public.profiles`:
   ```sql
   INSERT INTO public.profiles (id, email, full_name, role, status)
   VALUES ('<AUTH_USER_UUID>', 'janasevaorphanage31@gmail.com', 'Janaseva Super Admin', 'super_admin', 'active');
   ```
5. Run tests, lint, and production build:
   ```bash
   node --test tests/verify-security-and-logic.test.mjs
   npm run lint
   npm run build
   ```
