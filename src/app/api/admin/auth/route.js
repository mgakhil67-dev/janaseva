import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  return NextResponse.json({ admin: auth.admin });
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`admin-auth:${ip}`, {
      limit: 10,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please wait ${rate.retryAfterSec} seconds.`,
        },
        { status: 429 }
      );
    }

    const supabase = await createClient();
    const adminDb = createAdminClient();
    if (!supabase || !adminDb) {
      return NextResponse.json(
        { error: 'Supabase authentication is not configured.' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const action = body?.action || 'login';
    const email = String(body?.email || '').trim().toLowerCase();

    if (action === 'reset_password') {
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { error: 'Please enter a valid admin email address.' },
          { status: 400 }
        );
      }

      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${appUrl}/admin/login`,
      });

      // Always return generic confirmation to avoid email enumeration
      return NextResponse.json({
        message:
          'If an administrator account exists for that email, a password reset link has been sent.',
      });
    }

    const password = String(body?.password || '');
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const { data: signInData, error: signInError } =
      await supabase.auth.signInWithPassword({ email, password });

    if (signInError || !signInData?.user) {
      return NextResponse.json(
        { error: signInError?.message || 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await adminDb
      .from('profiles')
      .select('id, email, full_name, role, status')
      .eq('id', signInData.user.id)
      .maybeSingle();

    if (
      profileError ||
      !profile ||
      !['admin', 'super_admin'].includes(profile.role)
    ) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: 'Your account does not have administrator privileges.' },
        { status: 403 }
      );
    }

    if (profile.status && profile.status !== 'active') {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: 'This administrator account is currently suspended.' },
        { status: 403 }
      );
    }

    await adminDb
      .from('profiles')
      .update({ last_login: new Date().toISOString() })
      .eq('id', profile.id);

    return NextResponse.json({ admin: profile });
  } catch {
    return NextResponse.json(
      { error: 'Authentication service error.' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  return NextResponse.json({ signedOut: true });
}
