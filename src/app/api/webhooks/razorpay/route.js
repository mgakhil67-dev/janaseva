import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay';
import {
  generateReceiptNumber,
  sendOptionalReceiptEmail,
} from '@/lib/receipt';

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: 'Invalid webhook signature.' },
        { status: 401 }
      );
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'Database is not configured.' },
        { status: 503 }
      );
    }

    const payload = JSON.parse(rawBody);
    const eventType = payload?.event || 'unknown';
    const paymentEntity = payload?.payload?.payment?.entity;
    const orderEntity = payload?.payload?.order?.entity;

    const orderId =
      paymentEntity?.order_id || orderEntity?.id || null;
    const paymentId = paymentEntity?.id || null;

    // Derive deterministic unique event id for strict idempotency
    const headerEventId = request.headers.get('x-razorpay-event-id');
    const eventId =
      headerEventId ||
      `${eventType}:${orderId || 'no-order'}:${paymentId || 'no-payment'}`;

    // Check duplicate webhook delivery
    const { data: existingEvent } = await adminDb
      .from('webhook_events')
      .select('id')
      .eq('event_id', eventId)
      .maybeSingle();

    if (existingEvent) {
      return NextResponse.json({ status: 'duplicate_ignored' });
    }

    // Record event first to lock idempotency key (unique constraint protects concurrent retries)
    const { error: logError } = await adminDb.from('webhook_events').insert({
      event_id: eventId,
      event_type: eventType,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      payload,
    });

    if (logError) {
      if (logError.code === '23505') {
        return NextResponse.json({ status: 'duplicate_ignored' });
      }
      throw logError;
    }

    if (!orderId) {
      return NextResponse.json({ status: 'ignored_no_order_id' });
    }

    const { data: donation } = await adminDb
      .from('donations')
      .select('*')
      .eq('razorpay_order_id', orderId)
      .maybeSingle();

    if (!donation) {
      return NextResponse.json({ status: 'order_not_found' });
    }

    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const expectedPaise = Math.round(Number(donation.amount) * 100);
      const paidPaise = Number(
        paymentEntity?.amount ?? orderEntity?.amount_paid ?? expectedPaise
      );

      if (paidPaise !== expectedPaise) {
        return NextResponse.json(
          { error: 'Amount mismatch in webhook payload.' },
          { status: 400 }
        );
      }

      const alreadyPaid = donation.payment_status === 'paid';
      const receiptNumber =
        donation.receipt_number || generateReceiptNumber();

      if (!alreadyPaid) {
        await adminDb
          .from('donations')
          .update({
            payment_status: 'paid',
            razorpay_payment_id: paymentId || donation.razorpay_payment_id,
            receipt_number: receiptNumber,
            verified_at: donation.verified_at || new Date().toISOString(),
            failure_reason: null,
          })
          .eq('id', donation.id);

        const { data: org } = await adminDb
          .from('organization_settings')
          .select('organization_name, tax_exemption_enabled, tax_exemption_details')
          .limit(1)
          .maybeSingle();

        await sendOptionalReceiptEmail({
          to: donation.donor_email,
          donorName: donation.is_anonymous
            ? 'Well-Wisher'
            : donation.donor_name,
          amount: donation.amount,
          category: donation.donation_category,
          receiptNumber,
          paymentId: paymentId || 'Verified via Razorpay',
          paidAt: new Date().toISOString(),
          orgName: org?.organization_name || 'Ashrama Care',
          taxExemptionEnabled: Boolean(org?.tax_exemption_enabled),
          taxExemptionDetails: org?.tax_exemption_details || '',
        });
      }
    } else if (eventType === 'payment.failed') {
      // Only mark failed if still pending
      await adminDb
        .from('donations')
        .update({
          payment_status: 'failed',
          failure_reason:
            paymentEntity?.error_description || 'Payment failed at gateway.',
        })
        .eq('id', donation.id)
        .eq('payment_status', 'pending');
    }

    return NextResponse.json({ status: 'processed' });
  } catch (err) {
    console.error('Webhook processing error:', err);
    return NextResponse.json(
      { error: 'Webhook processing failed.' },
      { status: 500 }
    );
  }
}
