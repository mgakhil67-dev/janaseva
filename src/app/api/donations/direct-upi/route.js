import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { directUpiDonationSchema } from '@/lib/validation';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { getAdminAlertEmail } from '@/lib/email';
import { formatINR } from '@/lib/format';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`direct-upi:${ip}`, {
      limit: 15,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many submissions. Please wait ${rate.retryAfterSec} seconds and try again.`,
        },
        { status: 429 }
      );
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json(
        {
          error:
            'Database is not configured yet. Please configure Supabase credentials in .env.local to record donations.',
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = directUpiDonationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            'Please check your donation details and UTR reference.',
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const campaignId = data.campaignId || null;

    if (campaignId) {
      const { data: campaign, error: campError } = await adminDb
        .from('campaigns')
        .select('id, status')
        .eq('id', campaignId)
        .maybeSingle();

      if (campError || !campaign || campaign.status !== 'active') {
        return NextResponse.json(
          { error: 'Selected campaign is not currently active.' },
          { status: 400 }
        );
      }
    }

    // Prevent duplicate UTR submissions
    const { data: existingUtr } = await adminDb
      .from('donations')
      .select('id, payment_status')
      .eq('razorpay_payment_id', data.utrNumber)
      .maybeSingle();

    if (existingUtr) {
      return NextResponse.json(
        {
          error:
            'A donation with this UPI Transaction ID / UTR reference has already been submitted.',
        },
        { status: 409 }
      );
    }

    const referenceOrderId = `UPI-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`;

    const { data: inserted, error: insertError } = await adminDb
      .from('donations')
      .insert({
        campaign_id: campaignId,
        donor_name: data.donorName,
        donor_email: data.donorEmail,
        donor_phone: data.donorPhone,
        amount: data.amount,
        donation_category: data.donationCategory,
        payment_status: 'pending',
        payment_method: 'direct_upi',
        razorpay_order_id: referenceOrderId,
        razorpay_payment_id: data.utrNumber,
        is_anonymous: data.isAnonymous,
        donor_message: data.donorMessage || null,
        pan_number: data.panNumber || null,
        billing_address: data.billingAddress || null,
      })
      .select('id, razorpay_order_id, razorpay_payment_id, amount, created_at')
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: 'Unable to save direct UPI donation record.' },
        { status: 500 }
      );
    }

    // Optional alert to admin so they can verify in Axis Bank & approve
    if (process.env.RESEND_API_KEY) {
      const { data: org } = await adminDb
        .from('organization_settings')
        .select('organization_name, email')
        .limit(1)
        .maybeSingle();

      const adminEmail = getAdminAlertEmail(org?.email);
      const from =
        process.env.RECEIPT_FROM_EMAIL ||
        `${org?.organization_name || 'Janaseva Ashrama'} <onboarding@resend.dev>`;

      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [adminEmail],
          subject: `[Verify Axis UPI] ${formatINR(data.amount)} from ${data.donorName} (UTR: ${data.utrNumber})`,
          html: `<p>A donor submitted a Direct Axis Bank UPI payment for verification:</p>
            <ul>
              <li><strong>Donor:</strong> ${data.donorName} (${data.donorEmail} / ${data.donorPhone})</li>
              <li><strong>Amount:</strong> ${formatINR(data.amount)}</li>
              <li><strong>Category:</strong> ${data.donationCategory}</li>
              <li><strong>UPI UTR Reference:</strong> ${data.utrNumber}</li>
              <li><strong>Tracking Ref:</strong> ${referenceOrderId}</li>
            </ul>
            <p>Please verify this credit in your Axis Bank statement and click <strong>Verify & Mark Paid</strong> in the Admin Dashboard.</p>`,
        }),
      }).catch(() => {});
    }

    return NextResponse.json(
      {
        submitted: true,
        status: 'pending',
        referenceId: inserted.razorpay_order_id,
        utrNumber: inserted.razorpay_payment_id,
        amount: inserted.amount,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Direct UPI donation error:', err);
    return NextResponse.json(
      { error: 'Unable to submit direct UPI donation right now.' },
      { status: 500 }
    );
  }
}
