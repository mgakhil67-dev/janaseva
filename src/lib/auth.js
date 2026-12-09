import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Verifies that the current request belongs to an authenticated user
 * with an authorized admin role in public.profiles.
 */
export async function getAuthenticatedAdmin() {
  const supabase = await createClient();
  if (!supabase) {
    return { error: 'Supabase is not configured.', status: 503, admin: null };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: 'Authentication required.', status: 401, admin: null };
  }

  const adminDb = createAdminClient();
  const db = adminDb || supabase;

  const { data: profile, error: profileError } = await db
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('id', user.id)
    .single();

  if (
    profileError ||
    !profile ||
    !['admin', 'super_admin'].includes(profile.role)
  ) {
    return {
      error: 'Forbidden: Administrator access required.',
      status: 403,
      admin: null,
    };
  }

  return { error: null, status: 200, admin: profile, user };
}
