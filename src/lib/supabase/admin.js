import { createClient } from '@supabase/supabase-js';
import { getSupabaseAdminConfig } from '@/lib/supabase/config';

let adminClient = null;
let cachedConfigKey = '';

export function createAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('createAdminClient must never be called in browser code.');
  }

  const config = getSupabaseAdminConfig();
  if (!config.configured) {
    return null;
  }

  const nextKey = `${config.url}::${config.serviceRoleKey.slice(-8)}`;
  if (!adminClient || cachedConfigKey !== nextKey) {
    cachedConfigKey = nextKey;
    adminClient = createClient(config.url, config.serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return adminClient;
}
