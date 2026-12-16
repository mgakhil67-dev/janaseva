import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { sanitizeText } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminDb = createAdminClient();
  const { data, error } = await adminDb
    .from('transparency_documents')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: 'Failed to fetch transparency documents.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ documents: data || [] });
}

export async function POST(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const title = sanitizeText(body.title || '');
    const documentType = body.document_type;
    const fileUrl = String(body.file_url || '').trim();

    if (
      title.length < 2 ||
      !['registration', 'financial_report', 'compliance', 'other'].includes(
        documentType
      ) ||
      !fileUrl
    ) {
      return NextResponse.json(
        { error: 'Title, document type, and file URL are required.' },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from('transparency_documents')
      .insert({
        title,
        document_type: documentType,
        description: sanitizeText(body.description || ''),
        file_url: fileUrl,
        storage_path: body.storage_path || null,
        published_year: sanitizeText(body.published_year || ''),
        is_verified: Boolean(body.is_verified),
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to save document record.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ document: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error saving document.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const id = body?.id;
    if (!id || typeof body.is_verified !== 'boolean') {
      return NextResponse.json(
        { error: 'Document ID and verification status are required.' },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from('transparency_documents')
      .update({ is_verified: body.is_verified })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to update document status.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ document: data });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error updating document.' },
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
        { error: 'Document ID is required.' },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const { data: existing } = await adminDb
      .from('transparency_documents')
      .select('storage_path')
      .eq('id', id)
      .maybeSingle();

    const { error } = await adminDb
      .from('transparency_documents')
      .delete()
      .eq('id', id);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to delete document.' },
        { status: 500 }
      );
    }

    if (existing?.storage_path) {
      await adminDb.storage
        .from('transparency-docs')
        .remove([existing.storage_path]);
    }

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error deleting document.' },
      { status: 500 }
    );
  }
}
