import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { campaignSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

function makeSlug(title) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);
  return `${base}-${Date.now().toString(36)}`;
}

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminDb = createAdminClient();
  const { data, error } = await adminDb
    .from('campaigns')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: 'Failed to load campaigns.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ campaigns: data || [] });
}

export async function POST(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = campaignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid campaign data.' },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from('campaigns')
      .insert({
        title: parsed.data.title,
        slug: makeSlug(parsed.data.title),
        description: parsed.data.description,
        target_amount: parsed.data.target_amount,
        image_url: parsed.data.image_url || null,
        storage_path: parsed.data.storage_path || null,
        status: parsed.data.status,
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to create campaign.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ campaign: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error creating campaign.' },
      { status: 500 }
    );
  }
}
