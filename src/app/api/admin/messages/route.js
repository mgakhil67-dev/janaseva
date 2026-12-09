import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminDb = createAdminClient();
  const { data, error } = await adminDb
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: 'Failed to load contact messages.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ messages: data || [] });
}

export async function PATCH(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id, status } = await request.json();
    if (!id || !['unread', 'resolved'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid message status.' },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from('contact_messages')
      .update({ status })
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
      return NextResponse.json({ error: 'Message ID is required.' }, { status: 400 });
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
