import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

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

  const adminDb = createAdminClient();
  let query = adminDb
    .from('volunteers')
    .select('*')
    .order('created_at', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  if (search) {
    const safe = search.replace(/[%_,()]/g, '');
    if (safe) {
      query = query.or(
        `full_name.ilike.%${safe}%,email.ilike.%${safe}%,interest.ilike.%${safe}%`
      );
    }
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: 'Failed to load volunteer applications.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ volunteers: data || [] });
}

export async function PATCH(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id, status } = await request.json();
    if (!id || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid volunteer status update.' },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from('volunteers')
      .update({ status })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to update volunteer status.' },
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
