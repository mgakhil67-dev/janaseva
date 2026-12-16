import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  getRazorpayClient,
  verifyRazorpayPaymentSignature,
} from '@/lib/razorpay';
import { verifyPaymentSchema } from '@/lib/validation';
import {
  createReceiptAccessToken,
  generateReceiptNumber,
} from '@/lib/receipt';
import { sendDonationEmails } from '@/lib/email';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`verify-payment:${ip}`, {
      limit: 25,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many verification requests. Please wait briefly.' },
        { status: 429 }
      );
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'Database is not configured.' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid payment verification payload.' },
        { status: 400 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      parsed.data;

    // 1. Verify Razorpay cryptographic signature on server
    const isSignatureValid = verifyRazorpayPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isSignatureValid) {
      await adminDb
        .from('donations')
        .update({
          payment_status: 'failed',
          failure_reason: 'Invalid Razorpay signature detected.',
        })
        .eq('razorpay_order_id', razorpay_order_id)
        .eq('payment_status', 'pending');

      return NextResponse.json(
        { error: 'Payment signature verification failed.' },
        { status: 400 }
      );
    }

    // 2. Fetch existing donation record
    const { data: existingDonation, error: fetchError } = await adminDb
      .from('donations')
      .select('*')
      .eq('razorpay_order_id', razorpay_order_id)
      .maybeSingle();

    if (fetchError || !existingDonation) {
      return NextResponse.json(
        { error: 'Matching donation order was not found.' },
        { status: 404 }
      );
    }

    // 3. Trusted server-side Razorpay payment status & amount verification
    const razorpay = getRazorpayClient();
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    const expectedPaise = Math.round(Number(existingDonation.amount) * 100);
    if (
      !payment ||
      payment.order_id !== razorpay_order_id ||
      Number(payment.amount) !== expectedPaise ||
      payment.currency !== 'INR' ||
      !['captured', 'authorized'].includes(payment.status)
    ) {
      await adminDb
        .from('donations')
        .update({
          payment_status: 'failed',
          failure_reason: `Gateway verification mismatch (status: ${payment?.status || 'unknown'}).`,
        })
        .eq('id', existingDonation.id)
        .eq('payment_status', 'pending');

      return NextResponse.json(
        { error: 'Payment could not be verified with Razorpay.' },
        { status: 400 }
      );
    }

    // 4. Preserve existing receipt if webhook already verified this transaction
    const receiptNumber =
      existingDonation.receipt_number || generateReceiptNumber();
    const verifiedAt = existingDonation.verified_at || new Date().toISOString();

    const { data: updated, error: updateError } = await adminDb
      .from('donations')
      .update({
        payment_status: 'paid',
        razorpay_payment_id,
        razorpay_signature,
        payment_method: payment.method || existingDonation.payment_method || null,
        receipt_number: receiptNumber,
        verified_at: verifiedAt,
        failure_reason: null,
      })
      .eq('id', existingDonation.id)
      .select('*')
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: 'Payment verified, but failed to update donation record.' },
        { status: 500 }
      );
    }

    // 5. Email notifications (non-blocking: email failure never fails payment)
    if (existingDonation.payment_status !== 'paid') {
      const { data: org } = await adminDb
        .from('organization_settings')
        .select(
          'organization_name, email, tax_exemption_enabled, tax_exemption_details'
        )
        .limit(1)
        .maybeSingle();

      await sendDonationEmails({
        donorEmail: updated.donor_email,
        donorName: updated.donor_name,
        donorPhone: updated.donor_phone,
        amount: updated.amount,
        category: updated.donation_category,
        receiptNumber: updated.receipt_number,
        paymentId: updated.razorpay_payment_id,
        paidAt: updated.verified_at,
        isAnonymous: updated.is_anonymous,
        orgName: org?.organization_name || 'Janaseva Ashrama',
        orgEmail: org?.email,
        taxExemptionEnabled: Boolean(org?.tax_exemption_enabled),
        taxExemptionDetails: org?.tax_exemption_details || '',
      }).catch(() => {});
    }

    const receiptToken = createReceiptAccessToken(
      updated.receipt_number,
      updated.razorpay_order_id
    );

    return NextResponse.json({
      verified: true,
      receiptNumber: updated.receipt_number,
      orderId: updated.razorpay_order_id,
      paymentId: updated.razorpay_payment_id,
      receiptToken,
      donation: {
        donorName: updated.is_anonymous ? 'Anonymous Donor' : updated.donor_name,
        amount: updated.amount,
        donationCategory: updated.donation_category,
        paidAt: updated.verified_at,
        receiptNumber: updated.receipt_number,
        paymentId: updated.razorpay_payment_id,
      },
    });
  } catch (err) {
    console.error('Verify payment error:', err);
    return NextResponse.json(
      { error: 'Unable to verify payment right now.' },
      { status: 500 }
    );
  }
}
