import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { getRazorpayClient, isRazorpayConfigured } from '@/lib/razorpay';
import { sanitizeText } from '@/lib/validation';

export async function POST(request, context) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      { error: 'Razorpay credentials are not configured.' },
      { status: 503 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const reason = sanitizeText(
      body?.reason || 'Refund initiated by administrator'
    );

    const adminDb = createAdminClient();
    const { data: donation, error: fetchError } = await adminDb
      .from('donations')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError || !donation) {
      return NextResponse.json(
        { error: 'Donation record not found.' },
        { status: 404 }
      );
    }

    if (donation.payment_status !== 'paid' || !donation.razorpay_payment_id) {
      return NextResponse.json(
        {
          error:
            'Only verified paid donations with a Razorpay Payment ID can be refunded.',
        },
        { status: 400 }
      );
    }

    const razorpay = getRazorpayClient();
    const refund = await razorpay.payments.refund(
      donation.razorpay_payment_id,
      {
        amount: Math.round(Number(donation.amount) * 100),
        notes: {
          reason,
          initiated_by: auth.admin.email,
        },
      }
    );

    const { data: updated, error: updateError } = await adminDb
      .from('donations')
      .update({
        payment_status: 'refunded',
        refund_id: refund.id,
        refunded_at: new Date().toISOString(),
        refund_reason: reason,
        refunded_by: auth.admin.id,
      })
      .eq('id', donation.id)
      .select('*')
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: 'Refund processed at Razorpay, but failed to update DB.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      refunded: true,
      refundId: refund.id,
      donation: updated,
    });
  } catch (err) {
    console.error('Refund error:', err);
    return NextResponse.json(
      {
        error:
          err?.error?.description ||
          err?.message ||
          'Unable to process Razorpay refund.',
      },
      { status: 500 }
    );
  }
}
