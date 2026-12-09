import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getRazorpayClient, isRazorpayConfigured } from '@/lib/razorpay';
import { createDonationOrderSchema } from '@/lib/validation';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`create-order:${ip}`, {
      limit: 15,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${rate.retryAfterSec} seconds and try again.`,
        },
        { status: 429 }
      );
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json(
        {
          error:
            'Database is not configured yet. Please configure Supabase environment variables.',
        },
        { status: 503 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            'Payment gateway is not configured yet. Please configure Razorpay test/live credentials in .env.local.',
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = createDonationOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            'Please check your donation details and try again.',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const campaignId = data.campaignId || null;

    if (campaignId) {
      const { data: campaign, error: campError } = await adminDb
        .from('campaigns')
        .select('id, status, title')
        .eq('id', campaignId)
        .maybeSingle();

      if (campError || !campaign || campaign.status !== 'active') {
        return NextResponse.json(
          { error: 'Selected campaign is not currently active.' },
          { status: 400 }
        );
      }
    }

    const amountPaise = Math.round(data.amount * 100);
    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return NextResponse.json(
        { error: 'Minimum donation amount is ₹1.' },
        { status: 400 }
      );
    }

    const razorpay = getRazorpayClient();
    const orderReceiptRef = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: orderReceiptRef,
      notes: {
        category: data.donationCategory,
        donor_name: data.isAnonymous ? 'Anonymous' : data.donorName,
        campaign_id: campaignId || 'general',
      },
    });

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
        razorpay_order_id: order.id,
        is_anonymous: data.isAnonymous,
        donor_message: data.donorMessage || null,
        pan_number: data.panNumber || null,
        billing_address: data.billingAddress || null,
      })
      .select('id, razorpay_order_id, amount')
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: 'Failed to record donation order. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      donationId: inserted.id,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('Create order error:', err);
    return NextResponse.json(
      { error: 'Unable to initialize Razorpay payment order.' },
      { status: 500 }
    );
  }
}
