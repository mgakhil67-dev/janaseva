import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { escapeCsvCell } from '@/lib/format';
import { sanitizeText } from '@/lib/validation';

export const dynamic = 'force-dynamic';

const VALID_STATUSES = ['pending', 'contacted', 'approved', 'archived'];

export async function GET(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.trim() || '';
  const status = searchParams.get('status')?.trim() || '';
  const format = searchParams.get('format')?.trim() || 'json';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 25)));

  const adminDb = createAdminClient();
  let query = adminDb
    .from('volunteers')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  if (search) {
    const safe = search.replace(/[%_,()]/g, '');
    if (safe) {
      query = query.or(
        `full_name.ilike.%${safe}%,email.ilike.%${safe}%,phone.ilike.%${safe}%,interest.ilike.%${safe}%`
      );
    }
  }

  if (format === 'csv') {
    const { data, error } = await query.limit(2000);
    if (error) {
      return NextResponse.json(
        { error: 'Failed to export volunteer applications.' },
        { status: 500 }
      );
    }
    const headers = [
      'Full Name',
      'Email',
      'Phone',
      'Area of Interest',
      'Availability',
      'Status',
      'Message',
      'Admin Notes',
      'Applied At',
    ];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...(data || []).map((v) =>
        [
          v.full_name,
          v.email,
          v.phone,
          v.interest,
          v.availability,
          v.status,
          v.message || '',
          v.admin_notes || '',
          v.created_at,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    return new NextResponse(lines.join('\r\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="janaseva-volunteers-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data, count, error } = await query.range(from, to);

  if (error) {
    return NextResponse.json(
      { error: 'Failed to load volunteer applications.' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    volunteers: data || [],
    pagination: {
      page,
      limit,
      total: count ?? (data?.length || 0),
      totalPages: Math.max(
        1,
        Math.ceil((count ?? (data?.length || 0)) / limit)
      ),
    },
  });
}

export async function PATCH(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const id = body?.id;
    if (!id) {
      return NextResponse.json(
        { error: 'Volunteer ID is required.' },
        { status: 400 }
      );
    }

    const updates = {};
    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json(
          { error: 'Invalid volunteer status.' },
          { status: 400 }
        );
      }
      updates.status = body.status;
    }
    if (body.admin_notes !== undefined) {
      updates.admin_notes = sanitizeText(String(body.admin_notes || '')).slice(
        0,
        2000
      );
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: 'No valid update fields supplied.' },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from('volunteers')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to update volunteer record.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ volunteer: data });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error updating volunteer.' },
      { status: 500 }
    );
  }
}
