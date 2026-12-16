import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_ORG_SETTINGS,
} from '@/constants/site';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({
      configured: false,
      settings: DEFAULT_ORG_SETTINGS,
      campaigns: [],
      gallery: DEFAULT_GALLERY_ITEMS,
      documents: [],
      impactStats: {
        children_supported: 25,
        total_successful_donations: 0,
        total_funds_received: 0,
        unique_donors_count: 0,
        active_campaigns_count: 0,
      },
    });
  }

  try {
    const [settingsRes, campaignsRes, galleryRes, docsRes, statsRes] =
      await Promise.all([
        supabase.from('organization_settings').select('*').limit(1).maybeSingle(),
        supabase
          .from('campaigns')
          .select(
            'id, title, slug, description, target_amount, amount_raised, image_url, status, created_at'
          )
          .in('status', ['active', 'completed'])
          .order('created_at', { ascending: false }),
        supabase
          .from('gallery')
          .select('id, title, description, image_url, category, created_at')
          .order('created_at', { ascending: false }),
        supabase
          .from('transparency_documents')
          .select(
            'id, title, document_type, description, file_url, published_year, is_verified, created_at'
          )
          .eq('is_verified', true)
          .order('created_at', { ascending: false }),
        supabase.rpc('get_public_impact_stats'),
      ]);

    const dbGallery = galleryRes.data || [];

    return NextResponse.json({
      configured: true,
      settings: settingsRes.data || DEFAULT_ORG_SETTINGS,
      campaigns: campaignsRes.data || [],
      gallery: dbGallery.length > 0 ? dbGallery : DEFAULT_GALLERY_ITEMS,
      documents: docsRes.data || [],
      impactStats: statsRes.data || {
        children_supported: 25,
        total_successful_donations: 0,
        total_funds_received: 0,
        unique_donors_count: 0,
        active_campaigns_count: 0,
      },
    });
  } catch {
    return NextResponse.json(
      {
        configured: true,
        error: 'Unable to load public data.',
        settings: DEFAULT_ORG_SETTINGS,
        campaigns: [],
        gallery: DEFAULT_GALLERY_ITEMS,
        documents: [],
        impactStats: {
          children_supported: 25,
          total_successful_donations: 0,
          total_funds_received: 0,
          unique_donors_count: 0,
          active_campaigns_count: 0,
        },
      },
      { status: 500 }
    );
  }
}
