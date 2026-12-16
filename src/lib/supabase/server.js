import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getSupabasePublicConfig } from '@/lib/supabase/config';

export async function createClient() {
  const config = getSupabasePublicConfig();
  if (!config.configured) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where cookies cannot be mutated.
        }
      },
    },
  });
}

/**
 * Creates a Route Handler Supabase client that records cookies to apply
 * directly onto the outgoing NextResponse.
 */
export async function createRouteHandlerClient() {
  const config = getSupabasePublicConfig();
  if (!config.configured) {
    return { supabase: null, pendingCookies: [], config };
  }

  const cookieStore = await cookies();
  const pendingCookies = [];

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach((cookie) => {
          pendingCookies.push(cookie);
          try {
            cookieStore.set(cookie.name, cookie.value, cookie.options);
          } catch {
            // Will still be attached to NextResponse via applyPendingCookies
          }
        });
      },
    },
  });

  return { supabase, pendingCookies, config };
}

export function applyPendingCookies(response, pendingCookies) {
  for (const { name, value, options } of pendingCookies || []) {
    response.cookies.set(name, value, options);
  }
  return response;
}
