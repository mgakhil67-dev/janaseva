-- =============================================================================
-- ASHRAMA CARE - INITIAL DATABASE SCHEMA & SECURITY POLICIES
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. PROFILES (Admin users linked to Supabase Auth)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 2. ORGANIZATION SETTINGS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.organization_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_name TEXT NOT NULL DEFAULT 'Janaseva Ashrama',
  tagline TEXT NOT NULL DEFAULT '25 Children. One Family. A Brighter Future.',
  address TEXT NOT NULL DEFAULT 'Ashrama: #27, Gundu Thopu Turahalli, Near Govt School, Jayanagar Housing Society Layout, Subramanyapura, Bangalore - 560061',
  regd_office TEXT DEFAULT 'No.26/34, 50 Feet Road, T G Layout, Kathriguppe S.O, Bangalore South, BANGALORE, Karnataka 560085, INDIA',
  phone TEXT NOT NULL DEFAULT '+91 9980359595',
  whatsapp_number TEXT NOT NULL DEFAULT '919980359595',
  email TEXT NOT NULL DEFAULT 'janasevaorphanage31@gmail.com',
  logo_url TEXT,
  about_text TEXT NOT NULL DEFAULT 'Janaseva Ashrama is a dedicated residential home committed to nurturing 25 children with warm care, nutritious daily meals, quality schooling, healthcare, and a safe family-like environment.',
  history_text TEXT NOT NULL DEFAULT 'Established with a community vision to ensure no child grows up without care and opportunity, Janaseva Ashrama serves as a stable home where 25 children receive holistic support and guidance.',
  mission_text TEXT NOT NULL DEFAULT 'To provide every child in our care with wholesome nutrition, quality education, attentive healthcare, emotional well-being, and moral values in a dignified home.',
  vision_text TEXT NOT NULL DEFAULT 'A compassionate society where every child, regardless of background, thrives with security, education, and hope for a brighter tomorrow.',
  visiting_hours TEXT NOT NULL DEFAULT '10:00 AM – 6:00 PM (Prior notice requested)',
  maps_url TEXT DEFAULT 'https://maps.app.goo.gl/FMaM6eLKk3nNJmth8',
  map_embed_url TEXT,
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  tax_exemption_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  tax_exemption_details TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 3. CAMPAIGNS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(title) >= 3),
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  target_amount NUMERIC(12, 2) NOT NULL CHECK (target_amount > 0),
  amount_raised NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (amount_raised >= 0),
  image_url TEXT,
  storage_path TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns(status);

-- -----------------------------------------------------------------------------
-- 4. DONATIONS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  donor_name TEXT NOT NULL CHECK (char_length(donor_name) >= 2),
  donor_email TEXT NOT NULL,
  donor_phone TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 1 AND amount <= 10000000),
  donation_category TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'cancelled', 'refunded')),
  razorpay_order_id TEXT NOT NULL UNIQUE,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_signature TEXT,
  receipt_number TEXT UNIQUE,
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  donor_message TEXT,
  pan_number TEXT,
  billing_address TEXT,
  failure_reason TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_donations_status ON public.donations(payment_status);
CREATE INDEX IF NOT EXISTS idx_donations_category ON public.donations(donation_category);
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON public.donations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_donations_campaign_id ON public.donations(campaign_id);
CREATE INDEX IF NOT EXISTS idx_donations_email ON public.donations(donor_email);

-- -----------------------------------------------------------------------------
-- 5. RAZORPAY WEBHOOK IDEMPOTENCY LOG
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  payload JSONB NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_order ON public.webhook_events(razorpay_order_id);

-- -----------------------------------------------------------------------------
-- 6. VOLUNTEERS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.volunteers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(full_name) >= 2),
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  interest TEXT NOT NULL,
  availability TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'approved', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_volunteers_status ON public.volunteers(status);
CREATE INDEX IF NOT EXISTS idx_volunteers_created_at ON public.volunteers(created_at DESC);

-- -----------------------------------------------------------------------------
-- 7. GALLERY
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(title) >= 2),
  description TEXT,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  category TEXT NOT NULL CHECK (category IN ('Education', 'Food and Nutrition', 'Celebrations', 'Sports', 'Community Activities')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_category ON public.gallery(category);
CREATE INDEX IF NOT EXISTS idx_gallery_created_at ON public.gallery(created_at DESC);

-- -----------------------------------------------------------------------------
-- 8. CONTACT MESSAGES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) >= 2),
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL CHECK (char_length(message) >= 5),
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON public.contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON public.contact_messages(created_at DESC);

-- -----------------------------------------------------------------------------
-- 9. TRANSPARENCY & VERIFIED DOCUMENTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.transparency_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  document_type TEXT NOT NULL CHECK (document_type IN ('registration', 'financial_report', 'compliance', 'other')),
  description TEXT,
  file_url TEXT NOT NULL,
  storage_path TEXT,
  published_year TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- HELPER FUNCTIONS & TRIGGERS
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_campaigns_updated_at ON public.campaigns;
CREATE TRIGGER trg_campaigns_updated_at
  BEFORE UPDATE ON public.campaigns
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_org_settings_updated_at ON public.organization_settings;
CREATE TRIGGER trg_org_settings_updated_at
  BEFORE UPDATE ON public.organization_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Recompute campaign amount_raised strictly from verified paid donations
CREATE OR REPLACE FUNCTION public.recompute_campaign_amount_raised(target_campaign_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF target_campaign_id IS NULL THEN
    RETURN;
  END IF;

  UPDATE public.campaigns
  SET amount_raised = COALESCE((
    SELECT SUM(amount)
    FROM public.donations
    WHERE campaign_id = target_campaign_id
      AND payment_status = 'paid'
  ), 0)
  WHERE id = target_campaign_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_campaign_amount_raised_trigger()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.recompute_campaign_amount_raised(OLD.campaign_id);
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.campaign_id IS DISTINCT FROM NEW.campaign_id THEN
      PERFORM public.recompute_campaign_amount_raised(OLD.campaign_id);
    END IF;
    PERFORM public.recompute_campaign_amount_raised(NEW.campaign_id);
    RETURN NEW;
  ELSE
    PERFORM public.recompute_campaign_amount_raised(NEW.campaign_id);
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_donations_sync_campaign ON public.donations;
CREATE TRIGGER trg_donations_sync_campaign
  AFTER INSERT OR UPDATE OF payment_status, amount, campaign_id OR DELETE ON public.donations
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_campaign_amount_raised_trigger();

-- Public aggregate impact stats without exposing donor PII
CREATE OR REPLACE FUNCTION public.get_public_impact_stats()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'children_supported', 25,
    'total_successful_donations', COALESCE((SELECT COUNT(*) FROM public.donations WHERE payment_status = 'paid'), 0),
    'total_funds_received', COALESCE((SELECT SUM(amount) FROM public.donations WHERE payment_status = 'paid'), 0),
    'unique_donors_count', COALESCE((SELECT COUNT(DISTINCT LOWER(donor_email)) FROM public.donations WHERE payment_status = 'paid'), 0),
    'active_campaigns_count', COALESCE((SELECT COUNT(*) FROM public.campaigns WHERE status = 'active'), 0)
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_public_impact_stats() TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transparency_documents ENABLE ROW LEVEL SECURITY;

-- Profiles: Only admins can read own or admin profiles
DROP POLICY IF EXISTS "Admins can view profiles" ON public.profiles;
CREATE POLICY "Admins can view profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

-- Organization Settings: Public read, Admin write
DROP POLICY IF EXISTS "Public can read organization settings" ON public.organization_settings;
CREATE POLICY "Public can read organization settings"
  ON public.organization_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage organization settings" ON public.organization_settings;
CREATE POLICY "Admins can manage organization settings"
  ON public.organization_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Campaigns: Public reads active/completed, Admin full access
DROP POLICY IF EXISTS "Public can read active campaigns" ON public.campaigns;
CREATE POLICY "Public can read active campaigns"
  ON public.campaigns FOR SELECT
  TO anon, authenticated
  USING (status IN ('active', 'completed') OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage campaigns" ON public.campaigns;
CREATE POLICY "Admins can manage campaigns"
  ON public.campaigns FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Donations: STRICTLY NO PUBLIC READ/WRITE. Only Admins can read via RLS.
-- Server API routes using service_role handle order creation and payment verification.
DROP POLICY IF EXISTS "Admins can view donations" ON public.donations;
CREATE POLICY "Admins can view donations"
  ON public.donations FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Webhook events: Admin read only
DROP POLICY IF EXISTS "Admins can view webhook events" ON public.webhook_events;
CREATE POLICY "Admins can view webhook events"
  ON public.webhook_events FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Volunteers: Admin full access (public submissions go through validated API route)
DROP POLICY IF EXISTS "Admins can manage volunteers" ON public.volunteers;
CREATE POLICY "Admins can manage volunteers"
  ON public.volunteers FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Gallery: Public read, Admin full access
DROP POLICY IF EXISTS "Public can view gallery" ON public.gallery;
CREATE POLICY "Public can view gallery"
  ON public.gallery FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage gallery" ON public.gallery;
CREATE POLICY "Admins can manage gallery"
  ON public.gallery FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Contact messages: Admin full access (public submissions go through validated API route)
DROP POLICY IF EXISTS "Admins can manage contact messages" ON public.contact_messages;
CREATE POLICY "Admins can manage contact messages"
  ON public.contact_messages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Transparency Documents: Public reads verified docs only, Admin full access
DROP POLICY IF EXISTS "Public can view verified transparency docs" ON public.transparency_documents;
CREATE POLICY "Public can view verified transparency docs"
  ON public.transparency_documents FOR SELECT
  TO anon, authenticated
  USING (is_verified = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage transparency docs" ON public.transparency_documents;
CREATE POLICY "Admins can manage transparency docs"
  ON public.transparency_documents FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- DEFAULT SEED FOR INITIAL ORGANIZATION SETTINGS ROW (Editable from Admin)
-- -----------------------------------------------------------------------------
INSERT INTO public.organization_settings (organization_name, tagline)
SELECT 'Janaseva Ashrama', '25 Children. One Family. A Brighter Future.'
WHERE NOT EXISTS (SELECT 1 FROM public.organization_settings);

-- -----------------------------------------------------------------------------
-- SUPABASE STORAGE BUCKETS & POLICIES
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('gallery-images', 'gallery-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('campaign-images', 'campaign-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('org-assets', 'org-assets', true, 3145728, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('transparency-docs', 'transparency-docs', true, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read public storage buckets" ON storage.objects;
CREATE POLICY "Public read public storage buckets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('gallery-images', 'campaign-images', 'org-assets', 'transparency-docs'));

DROP POLICY IF EXISTS "Admins can upload to storage buckets" ON storage.objects;
CREATE POLICY "Admins can upload to storage buckets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    AND bucket_id IN ('gallery-images', 'campaign-images', 'org-assets', 'transparency-docs')
  );

DROP POLICY IF EXISTS "Admins can update storage buckets" ON storage.objects;
CREATE POLICY "Admins can update storage buckets"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    public.is_admin()
    AND bucket_id IN ('gallery-images', 'campaign-images', 'org-assets', 'transparency-docs')
  );

DROP POLICY IF EXISTS "Admins can delete from storage buckets" ON storage.objects;
CREATE POLICY "Admins can delete from storage buckets"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    public.is_admin()
    AND bucket_id IN ('gallery-images', 'campaign-images', 'org-assets', 'transparency-docs')
  );
