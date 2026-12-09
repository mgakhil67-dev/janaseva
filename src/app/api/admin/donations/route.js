import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { escapeCsvCell } from '@/lib/format';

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
    const fromDate = searchParams.get('fromDate')?.trim() || '';
    const toDate = searchParams.get('toDate')?.trim() || '';
    const format = searchParams.get('format')?.trim() || 'json';

    let query = adminDb
      .from('donations')
      .select('*, campaigns(title)')
      .order('created_at', { ascending: false });

    if (status && status !== 'all') {
      query = query.eq('payment_status', status);
    }
    if (category && category !== 'all') {
      query = query.eq('donation_category', category);
    }
    if (fromDate) {
      query = query.gte('created_at', `${fromDate}T00:00:00.000Z`);
    }
    if (toDate) {
      query = query.lte('created_at', `${toDate}T23:59:59.999Z`);
    }
    if (search) {
      const safeSearch = search.replace(/[%_,()]/g, '');
      if (safeSearch) {
        query = query.or(
          `donor_name.ilike.%${safeSearch}%,donor_email.ilike.%${safeSearch}%,receipt_number.ilike.%${safeSearch}%,razorpay_payment_id.ilike.%${safeSearch}%`
        );
      }
    }

    const { data, error } = await query.limit(500);
    if (error) {
      return NextResponse.json(
        { error: 'Failed to load donations.' },
        { status: 500 }
      );
    }

    const rows = data || [];

    if (format === 'csv') {
      const headers = [
        'Receipt Number',
        'Donor Name',
        'Email',
        'Phone',
        'Amount (INR)',
        'Category',
        'Campaign',
        'Status',
        'Anonymous',
        'Razorpay Order ID',
        'Razorpay Payment ID',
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
            row.is_anonymous ? 'Yes' : 'No',
            row.razorpay_order_id,
            row.razorpay_payment_id || '',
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
          'Content-Disposition': `attachment; filename="ashrama-care-donations-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    return NextResponse.json({ donations: rows });
  } catch {
    return NextResponse.json(
      { error: 'Unable to fetch donation records.' },
      { status: 500 }
    );
  }
}
