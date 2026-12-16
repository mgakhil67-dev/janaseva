-- =============================================================================
-- JANASEVA ASHRAMA - COMPLETE BACKEND & ADMIN PORTAL ENHANCEMENTS (002)
-- Run after 001_initial_schema.sql
-- =============================================================================

-- 1. Admin profiles enhancements (account status & last_login tracking)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ;

-- Update is_admin() to verify account is active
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
      AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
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
      AND role = 'super_admin'
      AND status = 'active'
  );
$$;

-- 2. Organization settings enhancements (Janaseva Ashrama details & Regd Office)
ALTER TABLE public.organization_settings
  ADD COLUMN IF NOT EXISTS regd_office TEXT,
  ADD COLUMN IF NOT EXISTS maps_url TEXT;

UPDATE public.organization_settings
SET
  organization_name = 'Janaseva Ashrama',
  tagline = '25 Children. One Family. A Brighter Future.',
  address = 'Ashrama: #27, Gundu Thopu Turahalli, Near Govt School, Jayanagar Housing Society Layout, Subramanyapura, Bangalore - 560061',
  regd_office = 'No.26/34, 50 Feet Road, T G Layout, Kathriguppe S.O, Bangalore South, BANGALORE, Karnataka 560085, INDIA',
  phone = '+91 9980359595',
  whatsapp_number = '919980359595',
  email = 'janasevaorphanage31@gmail.com',
  visiting_hours = '10:00 AM – 6:00 PM (Prior notice requested)',
  maps_url = 'https://maps.app.goo.gl/FMaM6eLKk3nNJmth8'
WHERE organization_name = 'Ashrama Care'
   OR email = 'care@ashramacare.org'
   OR address LIKE 'Campus Address%';

-- 3. Donations enhancements (payment method & Razorpay refund tracking)
ALTER TABLE public.donations
  ADD COLUMN IF NOT EXISTS payment_method TEXT,
  ADD COLUMN IF NOT EXISTS refund_id TEXT,
  ADD COLUMN IF NOT EXISTS refunded_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS refund_reason TEXT,
  ADD COLUMN IF NOT EXISTS refunded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- 4. Campaigns enhancements (allow 'archived' status)
ALTER TABLE public.campaigns
  DROP CONSTRAINT IF EXISTS campaigns_status_check;

ALTER TABLE public.campaigns
  ADD CONSTRAINT campaigns_status_check
  CHECK (status IN ('active', 'paused', 'completed', 'archived'));

-- 5. Volunteers enhancements (internal admin notes & updated_at)
ALTER TABLE public.volunteers
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DROP TRIGGER IF EXISTS trg_volunteers_updated_at ON public.volunteers;
CREATE TRIGGER trg_volunteers_updated_at
  BEFORE UPDATE ON public.volunteers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 6. Contact messages enhancements (read/unread flag + resolution status)
ALTER TABLE public.contact_messages
  ADD COLUMN IF NOT EXISTS is_read BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.contact_messages
  DROP CONSTRAINT IF EXISTS contact_messages_status_check;

ALTER TABLE public.contact_messages
  ADD CONSTRAINT contact_messages_status_check
  CHECK (status IN ('unread', 'read', 'open', 'resolved'));

CREATE INDEX IF NOT EXISTS idx_contact_messages_is_read ON public.contact_messages(is_read);
CREATE INDEX IF NOT EXISTS idx_donations_refund_id ON public.donations(refund_id);
