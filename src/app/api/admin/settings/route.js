import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { sanitizeText } from '@/lib/validation';
import { DEFAULT_ORG_SETTINGS } from '@/constants/site';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminDb = createAdminClient();
  const { data } = await adminDb
    .from('organization_settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  return NextResponse.json({ settings: data || DEFAULT_ORG_SETTINGS });
}

export async function PUT(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const payload = {
      organization_name: sanitizeText(
        body.organization_name || 'Janaseva Ashrama'
      ),
      tagline: sanitizeText(
        body.tagline || '25 Children. One Family. A Brighter Future.'
      ),
      address: sanitizeText(body.address || ''),
      regd_office: sanitizeText(body.regd_office || ''),
      phone: sanitizeText(body.phone || ''),
      whatsapp_number: sanitizeText(body.whatsapp_number || '').replace(
        /[^\d+]/g,
        ''
      ),
      email: sanitizeText(body.email || ''),
      logo_url: body.logo_url ? String(body.logo_url).trim() : null,
      about_text: sanitizeText(body.about_text || ''),
      history_text: sanitizeText(body.history_text || ''),
      mission_text: sanitizeText(body.mission_text || ''),
      vision_text: sanitizeText(body.vision_text || ''),
      visiting_hours: sanitizeText(body.visiting_hours || ''),
      maps_url: body.maps_url ? String(body.maps_url).trim() : null,
      map_embed_url: body.map_embed_url
        ? String(body.map_embed_url).trim()
        : null,
      social_links: {
        facebook: body.social_links?.facebook
          ? String(body.social_links.facebook).trim()
          : '',
        instagram: body.social_links?.instagram
          ? String(body.social_links.instagram).trim()
          : '',
        youtube: body.social_links?.youtube
          ? String(body.social_links.youtube).trim()
          : '',
      },
      tax_exemption_enabled: Boolean(body.tax_exemption_enabled),
      tax_exemption_details: sanitizeText(body.tax_exemption_details || ''),
    };

    const adminDb = createAdminClient();
    const { data: existing } = await adminDb
      .from('organization_settings')
      .select('id')
      .limit(1)
      .maybeSingle();

    let result;
    if (existing?.id) {
      result = await adminDb
        .from('organization_settings')
        .update(payload)
        .eq('id', existing.id)
        .select('*')
        .single();
    } else {
      result = await adminDb
        .from('organization_settings')
        .insert(payload)
        .select('*')
        .single();
    }

    if (result.error) {
      return NextResponse.json(
        { error: 'Failed to update organization settings.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ settings: result.data });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error saving settings.' },
      { status: 500 }
    );
  }
}
