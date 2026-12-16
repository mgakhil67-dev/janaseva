import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getSupabasePublicConfig } from '@/lib/supabase/config';

/**
 * Verifies that the current request belongs to an authenticated user
 * with an active authorized admin role in public.profiles.
 */
export async function getAuthenticatedAdmin({ requireSuperAdmin = false } = {}) {
  const pubConfig = getSupabasePublicConfig();
  if (!pubConfig.configured) {
    const missing = [...pubConfig.missingVars, ...pubConfig.invalidVars];
    return {
      code: 'missing_env',
      error: `Missing or invalid Supabase configuration (${missing.join(', ')}). Check .env.local.`,
      status: 503,
      admin: null,
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return {
      code: 'missing_env',
      error: 'Unable to initialize Supabase server client.',
      status: 503,
      admin: null,
    };
  }

  let user = null;
  try {
    const { data, error: userError } = await supabase.auth.getUser();
    if (userError || !data?.user) {
      return {
        code: 'unauthenticated',
        error: 'Authentication required. Please sign in.',
        status: 401,
        admin: null,
      };
    }
    user = data.user;
  } catch {
    return {
      code: 'network_error',
      error: 'Unable to reach Supabase Auth service to verify your session.',
      status: 502,
      admin: null,
    };
  }

  const adminDb = createAdminClient();
  const db = adminDb || supabase;

  const { data: profile, error: profileError } = await db
    .from('profiles')
    .select('id, email, full_name, role, status, last_login, created_at')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    return {
      code: 'db_error',
      error:
        profileError.code === '42P01'
          ? 'Database error: public.profiles table does not exist. Run the Supabase SQL migrations.'
          : 'Database error while verifying administrator profile.',
      status: 500,
      admin: null,
    };
  }

  if (!profile) {
    return {
      code: 'profile_not_found',
      error:
        'Administrator account not found in public.profiles. Add your Auth user UUID to public.profiles.',
      status: 403,
      admin: null,
    };
  }

  if (!['admin', 'super_admin'].includes(profile.role)) {
    return {
      code: 'unauthorized_role',
      error: 'Unauthorized user: Administrator access required.',
      status: 403,
      admin: null,
    };
  }

  if (profile.status && profile.status !== 'active') {
    return {
      code: 'suspended',
      error: 'Forbidden: This administrator account is suspended.',
      status: 403,
      admin: null,
    };
  }

  if (requireSuperAdmin && profile.role !== 'super_admin') {
    return {
      code: 'unauthorized_role',
      error: 'Forbidden: Super Admin privileges required for this action.',
      status: 403,
      admin: null,
    };
  }

  return { error: null, code: 'ok', status: 200, admin: profile, user };
}
