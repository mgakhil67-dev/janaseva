import { NextResponse } from 'next/server';
import { getSupabaseAdminConfig } from '@/lib/supabase/config';
import { isRazorpayConfigured } from '@/lib/razorpay';

export async function GET() {
  const supabaseAdmin = getSupabaseAdminConfig();

  return NextResponse.json({
    status: 'ok',
    supabaseConfigured: supabaseAdmin.configured,
    razorpayConfigured: isRazorpayConfigured(),
    razorpayMode: process.env.RAZORPAY_KEY_ID?.startsWith('rzp_live_')
      ? 'live'
      : 'test',
  });
}
