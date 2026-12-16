import { NextResponse } from 'next/server';
import {
  applyPendingCookies,
  createRouteHandlerClient,
} from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  getSupabaseAdminConfig,
  getSupabasePublicConfig,
} from '@/lib/supabase/config';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get('check') === '1') {
    const pub = getSupabasePublicConfig();
    const adm = getSupabaseAdminConfig();
    return NextResponse.json({
      configured: pub.configured,
      serviceRoleConfigured: adm.configured,
      missingVars: pub.missingVars,
      invalidVars: pub.invalidVars,
      missingServerVars: adm.missingVars,
    });
  }

  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json(
      { error: auth.error, code: auth.code },
      { status: auth.status }
    );
  }
  return NextResponse.json({ admin: auth.admin });
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`admin-auth:${ip}`, {
      limit: 15,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          code: 'rate_limited',
          error: `Too many authentication attempts. Please wait ${rate.retryAfterSec} seconds.`,
        },
        { status: 429 }
      );
    }

    const { supabase, pendingCookies, config } =
      await createRouteHandlerClient();

    if (!config.configured || !supabase) {
      const problems = [...config.missingVars, ...config.invalidVars];
      return NextResponse.json(
        {
          code: 'missing_env',
          missingVars: config.missingVars,
          invalidVars: config.invalidVars,
          error: `Missing or invalid Supabase environment variables in .env.local: ${problems.join(', ')}.`,
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const action = body?.action || 'login';
    const email = String(body?.email || '').trim().toLowerCase();

    // 1. Forgot Password Request
    if (action === 'reset_password') {
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          {
            code: 'invalid_input',
            error: 'Please enter a valid administrator email address.',
          },
          { status: 400 }
        );
      }

      const origin = new URL(request.url).origin;
      const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || origin;

      try {
        const { error: resetError } =
          await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${appUrl}/api/auth/callback?next=${encodeURIComponent('/admin/login?mode=update-password')}`,
          });

        if (resetError) {
          return NextResponse.json(
            {
              code: 'reset_failed',
              error:
                resetError.message ||
                'Unable to send password reset email right now.',
            },
            { status: 400 }
          );
        }
      } catch {
        return NextResponse.json(
          {
            code: 'network_error',
            error:
              'Network connection failure while contacting Supabase Auth. Check NEXT_PUBLIC_SUPABASE_URL.',
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        message:
          'If an administrator account exists for that email, a password reset link has been sent.',
      });
    }

    // 2. Complete Password Update from Recovery Link
    if (action === 'update_password') {
      const newPassword = String(body?.newPassword || '');
      if (newPassword.length < 8) {
        return NextResponse.json(
          {
            code: 'invalid_input',
            error: 'New password must be at least 8 characters long.',
          },
          { status: 400 }
        );
      }

      try {
        const { data: userCheck, error: userErr } =
          await supabase.auth.getUser();
        if (userErr || !userCheck?.user) {
          return NextResponse.json(
            {
              code: 'unauthenticated',
              error:
                'Password recovery session expired or missing. Please request a new reset link.',
            },
            { status: 401 }
          );
        }

        const { error: updateErr } = await supabase.auth.updateUser({
          password: newPassword,
        });
        if (updateErr) {
          return NextResponse.json(
            {
              code: 'update_failed',
              error: updateErr.message || 'Failed to update password.',
            },
            { status: 400 }
          );
        }

        const res = NextResponse.json({
          message:
            'Your password has been updated. You can now sign in with your new password.',
        });
        return applyPendingCookies(res, pendingCookies);
      } catch {
        return NextResponse.json(
          {
            code: 'network_error',
            error: 'Network connection failure while updating password.',
          },
          { status: 502 }
        );
      }
    }

    // 3. Standard Email & Password Login
    const password = String(body?.password || '');
    if (!email || !password) {
      return NextResponse.json(
        {
          code: 'invalid_input',
          error: 'Email address and password are required.',
        },
        { status: 400 }
      );
    }

    let signInData;
    try {
      const result = await supabase.auth.signInWithPassword({ email, password });
      if (result.error || !result.data?.user) {
        const msg = result.error?.message || 'Invalid email or password.';
        const lower = msg.toLowerCase();
        const friendly = lower.includes('invalid login credentials')
          ? 'Invalid email or password.'
          : lower.includes('email not confirmed')
            ? 'Administrator email is not confirmed in Supabase Auth.'
            : msg;
        return NextResponse.json(
          { code: 'invalid_credentials', error: friendly },
          { status: 401 }
        );
      }
      signInData = result.data;
    } catch {
      return NextResponse.json(
        {
          code: 'network_error',
          error:
            'Network connection failure: Unable to reach Supabase Auth. Verify NEXT_PUBLIC_SUPABASE_URL and your internet connection.',
        },
        { status: 502 }
      );
    }

    // Verify administrator role in public.profiles
    const adminDb = createAdminClient();
    const db = adminDb || supabase;

    const { data: profile, error: profileError } = await db
      .from('profiles')
      .select('id, email, full_name, role, status')
      .eq('id', signInData.user.id)
      .maybeSingle();

    if (profileError) {
      await supabase.auth.signOut();
      const res = NextResponse.json(
        {
          code: 'db_error',
          error:
            profileError.code === '42P01'
              ? 'Database error: public.profiles table does not exist. Run the Supabase SQL migrations.'
              : 'Database error while verifying administrator profile.',
        },
        { status: 500 }
      );
      return applyPendingCookies(res, pendingCookies);
    }

    if (!profile) {
      await supabase.auth.signOut();
      const res = NextResponse.json(
        {
          code: 'profile_not_found',
          error:
            'Administrator account not found in public.profiles. Link this Auth user UUID in the profiles table.',
        },
        { status: 403 }
      );
      return applyPendingCookies(res, pendingCookies);
    }

    if (!['admin', 'super_admin'].includes(profile.role)) {
      await supabase.auth.signOut();
      const res = NextResponse.json(
        {
          code: 'unauthorized_role',
          error:
            'Unauthorized user: Your account does not have admin or super_admin privileges.',
        },
        { status: 403 }
      );
      return applyPendingCookies(res, pendingCookies);
    }

    if (profile.status && profile.status !== 'active') {
      await supabase.auth.signOut();
      const res = NextResponse.json(
        {
          code: 'suspended',
          error: 'This administrator account is currently suspended.',
        },
        { status: 403 }
      );
      return applyPendingCookies(res, pendingCookies);
    }

    if (adminDb) {
      await adminDb
        .from('profiles')
        .update({ last_login: new Date().toISOString() })
        .eq('id', profile.id);
    }

    const res = NextResponse.json({
      admin: profile,
      redirectTo: '/admin',
    });
    return applyPendingCookies(res, pendingCookies);
  } catch {
    return NextResponse.json(
      {
        code: 'server_error',
        error: 'Unexpected authentication service error.',
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const { supabase, pendingCookies } = await createRouteHandlerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  const res = NextResponse.json({ signedOut: true });
  return applyPendingCookies(res, pendingCookies);
}
