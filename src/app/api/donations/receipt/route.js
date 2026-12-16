import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyReceiptAccessToken } from '@/lib/receipt';
import { DEFAULT_ORG_SETTINGS } from '@/constants/site';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const receiptNumber = searchParams.get('receipt')?.trim() || '';
    const orderId = searchParams.get('orderId')?.trim() || '';
    const token = searchParams.get('token')?.trim() || '';

    if (!receiptNumber || !orderId || !token) {
      return NextResponse.json(
        { error: 'Missing receipt verification parameters.' },
        { status: 400 }
      );
    }

    if (!verifyReceiptAccessToken(receiptNumber, orderId, token)) {
      return NextResponse.json(
        { error: 'Unauthorized or invalid receipt link.' },
        { status: 403 }
      );
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'Database is not configured.' },
        { status: 503 }
      );
    }

    const [{ data: donation, error }, { data: org }] = await Promise.all([
      adminDb
        .from('donations')
        .select(
          'donor_name, amount, donation_category, payment_status, razorpay_order_id, razorpay_payment_id, receipt_number, is_anonymous, verified_at, created_at, pan_number, billing_address'
        )
        .eq('receipt_number', receiptNumber)
        .eq('razorpay_order_id', orderId)
        .eq('payment_status', 'paid')
        .maybeSingle(),
      adminDb
        .from('organization_settings')
        .select(
          'organization_name, address, regd_office, phone, email, logo_url, tax_exemption_enabled, tax_exemption_details'
        )
        .limit(1)
        .maybeSingle(),
    ]);

    if (error || !donation) {
      return NextResponse.json(
        { error: 'Verified receipt record not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      receipt: {
        receiptNumber: donation.receipt_number,
        donorName: donation.is_anonymous
          ? 'Anonymous Donor'
          : donation.donor_name,
        isAnonymous: donation.is_anonymous,
        amount: donation.amount,
        donationCategory: donation.donation_category,
        orderId: donation.razorpay_order_id,
        paymentId: donation.razorpay_payment_id,
        paidAt: donation.verified_at || donation.created_at,
        panNumber: donation.is_anonymous ? null : donation.pan_number,
        billingAddress: donation.is_anonymous ? null : donation.billing_address,
      },
      organization: org || DEFAULT_ORG_SETTINGS,
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to fetch receipt details.' },
      { status: 500 }
    );
  }
}
