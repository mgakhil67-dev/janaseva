import { NextResponse } from 'next/server';
import {
  applyPendingCookies,
  createRouteHandlerClient,
} from '@/lib/supabase/server';

export async function GET(request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') || '/admin/login?mode=update-password';

  if (code) {
    const { supabase, pendingCookies } = await createRouteHandlerClient();
    if (supabase) {
      await supabase.auth.exchangeCodeForSession(code);
      const response = NextResponse.redirect(new URL(next, requestUrl.origin));
      return applyPendingCookies(response, pendingCookies);
    }
  }

  return NextResponse.redirect(
    new URL('/admin/login?error=invalid_recovery_link', requestUrl.origin)
  );
}
