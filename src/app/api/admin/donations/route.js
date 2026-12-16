import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { escapeCsvCell } from '@/lib/format';
import { createReceiptAccessToken } from '@/lib/receipt';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminDb = createAdminClient();
  if (!adminDb) {
    return NextResponse.json(
      { error: 'Service role client not configured.' },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim() || '';
    const status = searchParams.get('status')?.trim() || '';
    const category = searchParams.get('category')?.trim() || '';
    const campaignId = searchParams.get('campaignId')?.trim() || '';
    const minAmount = searchParams.get('minAmount')?.trim() || '';
    const maxAmount = searchParams.get('maxAmount')?.trim() || '';
    const fromDate = searchParams.get('fromDate')?.trim() || '';
    const toDate = searchParams.get('toDate')?.trim() || '';
    const donorEmail = searchParams.get('donorEmail')?.trim() || '';
    const format = searchParams.get('format')?.trim() || 'json';
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 25)));

    let query = adminDb
      .from('donations')
      .select('*, campaigns(id, title)', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (status && status !== 'all') {
      query = query.eq('payment_status', status);
    }
    if (category && category !== 'all') {
      query = query.eq('donation_category', category);
    }
    if (campaignId && campaignId !== 'all') {
      query = query.eq('campaign_id', campaignId);
    }
    if (minAmount && Number.isFinite(Number(minAmount))) {
      query = query.gte('amount', Number(minAmount));
    }
    if (maxAmount && Number.isFinite(Number(maxAmount))) {
      query = query.lte('amount', Number(maxAmount));
    }
    if (fromDate) {
      query = query.gte('created_at', `${fromDate}T00:00:00.000Z`);
    }
    if (toDate) {
      query = query.lte('created_at', `${toDate}T23:59:59.999Z`);
    }
    if (donorEmail) {
      query = query.ilike('donor_email', donorEmail);
    }
    if (search) {
      const safeSearch = search.replace(/[%_,()]/g, '');
      if (safeSearch) {
        query = query.or(
          `donor_name.ilike.%${safeSearch}%,donor_email.ilike.%${safeSearch}%,donor_phone.ilike.%${safeSearch}%,receipt_number.ilike.%${safeSearch}%,razorpay_payment_id.ilike.%${safeSearch}%`
        );
      }
    }

    if (format === 'csv') {
      const { data, error } = await query.limit(2000);
      if (error) {
        return NextResponse.json(
          { error: 'Failed to export donations.' },
          { status: 500 }
        );
      }
      const rows = data || [];
      const headers = [
        'Receipt Number',
        'Donor Name',
        'Email',
        'Phone',
        'Amount (INR)',
        'Category',
        'Campaign',
        'Status',
        'Payment Method',
        'Anonymous',
        'Razorpay Order ID',
        'Razorpay Payment ID',
        'Refund ID',
        'PAN Number',
        'Created At',
        'Verified At',
      ];

      const csvLines = [
        headers.map(escapeCsvCell).join(','),
        ...rows.map((row) =>
          [
            row.receipt_number || '',
            row.donor_name,
            row.donor_email,
            row.donor_phone,
            row.amount,
            row.donation_category,
            row.campaigns?.title || '',
            row.payment_status,
            row.payment_method || '',
            row.is_anonymous ? 'Yes' : 'No',
            row.razorpay_order_id,
            row.razorpay_payment_id || '',
            row.refund_id || '',
            row.pan_number || '',
            row.created_at,
            row.verified_at || '',
          ]
            .map(escapeCsvCell)
            .join(',')
        ),
      ];

      return new NextResponse(csvLines.join('\r\n'), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="janaseva-donations-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    const { data, count, error } = await query.range(from, to);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to load donations.' },
        { status: 500 }
      );
    }

    const enriched = (data || []).map((row) => ({
      ...row,
      receipt_token:
        row.payment_status === 'paid' && row.receipt_number
          ? createReceiptAccessToken(row.receipt_number, row.razorpay_order_id)
          : null,
    }));

    return NextResponse.json({
      donations: enriched,
      pagination: {
        page,
        limit,
        total: count ?? enriched.length,
        totalPages: Math.max(1, Math.ceil((count ?? enriched.length) / limit)),
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to fetch donation records.' },
      { status: 500 }
    );
  }
}
