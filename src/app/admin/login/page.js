'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  HeartHandshake,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode =
    searchParams.get('mode') === 'update-password'
      ? 'update-password'
      : 'login';

  const [mode, setMode] = useState(initialMode); // 'login' | 'reset' | 'update-password'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [configWarning, setConfigWarning] = useState('');

  useEffect(() => {
    if (searchParams.get('error') === 'invalid_recovery_link') {
      setError(
        'Password recovery link is invalid or expired. Please request a new reset link.'
      );
    }

    async function checkSupabaseConfig() {
      try {
        const res = await fetch('/api/admin/auth?check=1');
        if (!res.ok) return;
        const json = await res.json();
        if (!json.configured) {
          const vars = [
            ...(json.missingVars || []),
            ...(json.invalidVars || []),
          ];
          setConfigWarning(
            `Supabase environment variables missing or placeholder in .env.local: ${vars.join(', ')}.`
          );
        }
      } catch {
        // Ignore silent status check error
      }
    }

    checkSupabaseConfig();
  }, [searchParams]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          email: email.trim(),
          password,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || 'Authentication failed.');
        setLoading(false);
        return;
      }

      router.push(json.redirectTo || '/admin');
      router.refresh();
    } catch {
      setError(
        'Network connection failure: Unable to reach the server. Please try again.'
      );
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset_password',
          email: email.trim(),
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || 'Unable to send reset link.');
      } else {
        setInfo(json.message);
      }
    } catch {
      setError('Network connection failure while requesting password reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_password',
          newPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Unable to update password.');
      } else {
        setInfo(json.message);
        setMode('login');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch {
      setError('Network connection failure while updating password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#FAF8F3] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#525B56] hover:text-[#1B4332]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to JANASEVA Website
        </Link>

        <div className="overflow-hidden rounded-3xl border border-[#DFD4BC] bg-white shadow-xl">
          <div className="bg-[#143024] px-8 py-7 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C89D42] text-[#143024]">
                <HeartHandshake className="h-6 w-6" />
              </span>
              <div>
                <h1 className="font-serif text-2xl font-bold">
                  JANASEVA Admin Portal
                </h1>
                <p className="text-xs text-[#DCE4DF]">
                  Authorized Janaseva Ashrama Administrators Only
                </p>
              </div>
            </div>
          </div>

          <div className="p-8">
            {configWarning && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-semibold">Supabase Setup Required</p>
                  <p className="mt-0.5">{configWarning}</p>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-5">
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    {error}
                  </div>
                )}
                {info && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    {info}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-sm font-semibold text-[#1F2421]"
                  >
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="janasevaorphanage31@gmail.com"
                    className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-password"
                      className="block text-sm font-semibold text-[#1F2421]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setError('');
                        setInfo('');
                      }}
                      className="text-xs font-semibold text-[#1B4332] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B4332] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#133024] disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4 text-[#E9D9B3]" />
                      Sign In to Dashboard
                    </>
                  )}
                </button>
              </form>
            )}

            {mode === 'reset' && (
              <form onSubmit={handlePasswordReset} className="space-y-5">
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    {error}
                  </div>
                )}
                {info && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    {info}
                  </div>
                )}

                <div>
                  <h2 className="font-serif text-xl font-bold text-[#1F2421]">
                    Reset Administrator Password
                  </h2>
                  <p className="mt-1 text-xs text-[#525B56]">
                    Enter your administrator email to receive a password reset
                    link from Supabase Auth.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-sm font-semibold text-[#1F2421]"
                  >
                    Admin Email
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="janasevaorphanage31@gmail.com"
                    className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B4332] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#133024] disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Reset Link...
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4 text-[#E9D9B3]" />
                      Send Password Reset Email
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setInfo('');
                  }}
                  className="w-full text-center text-xs font-semibold text-[#525B56] hover:text-[#1B4332]"
                >
                  Back to Sign In
                </button>
              </form>
            )}

            {mode === 'update-password' && (
              <form onSubmit={handleUpdatePassword} className="space-y-5">
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    {error}
                  </div>
                )}
                {info && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    {info}
                  </div>
                )}

                <div>
                  <h2 className="font-serif text-xl font-bold text-[#1F2421]">
                    Set New Administrator Password
                  </h2>
                  <p className="mt-1 text-xs text-[#525B56]">
                    Choose a strong new password (at least 8 characters).
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-sm font-semibold text-[#1F2421]"
                  >
                    New Password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="block text-sm font-semibold text-[#1F2421]"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B4332] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#133024] disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4 text-[#E9D9B3]" />
                      Update Password
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setInfo('');
                  }}
                  className="w-full text-center text-xs font-semibold text-[#525B56] hover:text-[#1B4332]"
                >
                  Back to Sign In
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F3]" />}>
      <AdminLoginContent />
    </Suspense>
  );
}
