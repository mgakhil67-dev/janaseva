import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { generateReceiptNumber } from '@/lib/receipt';
import { sendDonationEmails } from '@/lib/email';

export async function POST(_request, context) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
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

    if (donation.payment_status === 'paid') {
      return NextResponse.json({ donation, alreadyPaid: true });
    }

    if (donation.payment_status !== 'pending') {
      return NextResponse.json(
        { error: 'Only pending donations can be verified as paid.' },
        { status: 400 }
      );
    }

    const receiptNumber = donation.receipt_number || generateReceiptNumber();
    const verifiedAt = new Date().toISOString();

    const { data: updated, error: updateError } = await adminDb
      .from('donations')
      .update({
        payment_status: 'paid',
        receipt_number: receiptNumber,
        verified_at: verifiedAt,
        failure_reason: null,
      })
      .eq('id', donation.id)
      .select('*')
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: 'Failed to mark donation as verified.' },
        { status: 500 }
      );
    }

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
      paymentId: updated.razorpay_payment_id || updated.razorpay_order_id,
      paidAt: updated.verified_at,
      isAnonymous: updated.is_anonymous,
      orgName: org?.organization_name || 'Janaseva Ashrama',
      orgEmail: org?.email,
      taxExemptionEnabled: Boolean(org?.tax_exemption_enabled),
      taxExemptionDetails: org?.tax_exemption_details || '',
    }).catch(() => {});

    return NextResponse.json({ verified: true, donation: updated });
  } catch (err) {
    console.error('Verify direct UPI error:', err);
    return NextResponse.json(
      { error: 'Unable to verify direct UPI donation.' },
      { status: 500 }
    );
  }
}
