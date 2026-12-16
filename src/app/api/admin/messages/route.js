import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.trim() || '';
  const filter = searchParams.get('filter')?.trim() || 'all';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 25)));

  const adminDb = createAdminClient();
  let query = adminDb
    .from('contact_messages')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (filter === 'unread') {
    query = query.eq('is_read', false);
  } else if (filter === 'read') {
    query = query.eq('is_read', true);
  } else if (filter === 'resolved') {
    query = query.eq('status', 'resolved');
  } else if (filter === 'open') {
    query = query.neq('status', 'resolved');
  }

  if (search) {
    const safe = search.replace(/[%_,()]/g, '');
    if (safe) {
      query = query.or(
        `name.ilike.%${safe}%,email.ilike.%${safe}%,subject.ilike.%${safe}%,message.ilike.%${safe}%`
      );
    }
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data, count, error } = await query.range(from, to);

  if (error) {
    return NextResponse.json(
      { error: 'Failed to load contact messages.' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    messages: data || [],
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
        { error: 'Message ID is required.' },
        { status: 400 }
      );
    }

    const updates = {};
    if (typeof body.is_read === 'boolean') {
      updates.is_read = body.is_read;
      if (!body.status) {
        updates.status = body.is_read ? 'read' : 'unread';
      }
    }
    if (body.status !== undefined) {
      if (!['unread', 'read', 'open', 'resolved'].includes(body.status)) {
        return NextResponse.json(
          { error: 'Invalid message status.' },
          { status: 400 }
        );
      }
      updates.status = body.status;
      if (body.status === 'resolved' || body.status === 'read') {
        updates.is_read = true;
      } else if (body.status === 'unread') {
        updates.is_read = false;
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: 'No valid update fields supplied.' },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from('contact_messages')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to update message status.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: data });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error updating message.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { error: 'Message ID is required.' },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const { error } = await adminDb
      .from('contact_messages')
      .delete()
      .eq('id', id);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to delete message.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error deleting message.' },
      { status: 500 }
    );
  }
}
