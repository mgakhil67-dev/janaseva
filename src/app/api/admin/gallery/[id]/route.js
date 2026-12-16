import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { gallerySchema } from '@/lib/validation';

export async function PATCH(request, context) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = gallerySchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid gallery update.' },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from('gallery')
      .update(parsed.data)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to update gallery item.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ item: data });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error updating gallery item.' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, context) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const adminDb = createAdminClient();

    const { data: existing } = await adminDb
      .from('gallery')
      .select('storage_path')
      .eq('id', id)
      .maybeSingle();

    const { error } = await adminDb.from('gallery').delete().eq('id', id);
    if (error) {
      return NextResponse.json(
        { error: 'Failed to delete gallery item.' },
        { status: 500 }
      );
    }

    if (existing?.storage_path) {
      await adminDb.storage
        .from('gallery-images')
        .remove([existing.storage_path]);
    }

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error deleting gallery item.' },
      { status: 500 }
    );
  }
}
