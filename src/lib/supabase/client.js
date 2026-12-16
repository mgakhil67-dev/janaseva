import { createBrowserClient } from '@supabase/ssr';
import { getSupabasePublicConfig } from '@/lib/supabase/config';

export function createClient() {
  const config = getSupabasePublicConfig();

  if (!config.configured) {
    const problems = [...config.missingVars, ...config.invalidVars];
    throw new Error(
      `Missing or invalid Supabase environment variables: ${problems.join(', ')}. Configure them in .env.local and restart the server.`
    );
  }

  return createBrowserClient(config.url, config.anonKey);
}
