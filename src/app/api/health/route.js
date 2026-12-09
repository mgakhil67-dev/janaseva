import { NextResponse } from 'next/server';
import { isRazorpayConfigured } from '@/lib/razorpay';

export async function GET() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  return NextResponse.json({
    status: 'ok',
    supabaseConfigured,
    razorpayConfigured: isRazorpayConfigured(),
    razorpayMode: process.env.RAZORPAY_KEY_ID?.startsWith('rzp_live_')
      ? 'live'
      : 'test',
  });
}
