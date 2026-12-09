import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { paymentFailureSchema } from '@/lib/validation';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`payment-failure:${ip}`, {
      limit: 30,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }

    const body = await request.json();
    const parsed = paymentFailureSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 });
    }

    const { razorpay_order_id, status, reason } = parsed.data;

    // Never overwrite an already paid donation
    await adminDb
      .from('donations')
      .update({
        payment_status: status,
        failure_reason: reason,
      })
      .eq('razorpay_order_id', razorpay_order_id)
      .eq('payment_status', 'pending');

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
