'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { api, ApiClientError } from '@/lib/api';
import {
  formatFirebaseAuthError,
  signInWithFirebaseEmail,
  signInWithFirebaseGoogle,
  signOutFirebase,
} from '@/lib/firebase';

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { idToken } = await signInWithFirebaseEmail(email, password);
      await api.loginWithFirebase(idToken, rememberMe);
      await refresh();
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiClientError) {
        await signOutFirebase();
        setError(err.message);
      } else {
        setError(formatFirebaseAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setSubmitting(true);
    setError(null);
    try {
      const { idToken } = await signInWithFirebaseGoogle();
      await api.loginWithFirebase(idToken, rememberMe);
      await refresh();
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiClientError) {
        await signOutFirebase();
        setError(err.message);
      } else {
        setError(formatFirebaseAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMfaSubmit(e: FormEvent) {
    e.preventDefault();
    if (!mfaToken) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.loginMfa(mfaToken, mfaCode);
      await refresh();
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Invalid verification code');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#f5f6f8] px-4 py-14 sm:py-20">
      <div className="mx-auto w-full max-w-md overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]">
        <div className="bg-[#222429] px-7 py-5 text-center text-white">
          <h1 className="font-mono text-lg font-bold tracking-tight">
            {mfaToken ? 'Two-Factor Verification' : 'Sign In to TemporaMail'}
          </h1>
          <p className="mt-1 font-mono text-xs text-[#9aa0ac]">
            {mfaToken
              ? 'Enter the 6-digit code from your authenticator app.'
              : 'Access saved addresses, custom aliases, and API keys.'}
          </p>
        </div>

        <div className="p-7">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-mono text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {mfaToken ? (
            <form onSubmit={(e) => void handleMfaSubmit(e)} className="space-y-4">
              <div>
                <label
                  htmlFor="mfa-code"
                  className="mb-1.5 block font-mono text-xs font-semibold text-[#4b5563]"
                >
                  Authenticator or Recovery Code
                </label>
                <div className="relative">
                  <ShieldCheck className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#00c497]" />
                  <input
                    id="mfa-code"
                    type="text"
                    autoComplete="one-time-code"
                    required
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="123456 or XXXX-XXXX"
                    className="w-full rounded-full border border-[#dce0e8] bg-[#f8f9fb] py-3 pr-4 pl-10 font-mono text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#00c497] py-3 font-mono text-xs font-bold text-white transition hover:bg-[#00b087] disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                {submitting ? 'Verifying…' : 'Verify & Sign In'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMfaToken(null);
                  setMfaCode('');
                  setError(null);
                }}
                className="w-full text-center font-mono text-xs font-medium text-[#6b7280] hover:text-[#222429]"
              >
                Back to password login
              </button>
            </form>
          ) : (
            <>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleGoogleSignIn()}
                className="tm2-action-pill flex w-full items-center justify-center gap-2.5 rounded-full py-3 font-mono text-xs font-semibold text-[#222429] disabled:opacity-60"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.11A12 12 0 0 0 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.27V6.62H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4.01-3.11Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.11c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Continue with Google
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#e7eaef]" />
                <span className="font-mono text-[11px] text-[#9aa0ac]">or with email</span>
                <div className="h-px flex-1 bg-[#e7eaef]" />
              </div>

              <form onSubmit={(e) => void handlePasswordSubmit(e)} className="space-y-4">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block font-mono text-xs font-semibold text-[#4b5563]"
                  >
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-3 text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="font-mono text-xs font-semibold text-[#4b5563]"
                    >
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="font-mono text-[11px] font-semibold text-[#00a67f] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••"
                    className="w-full rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-3 text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-[#6b7280]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#00c497]"
                  />
                  Keep me signed in for 30 days
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#00c497] py-3 font-mono text-xs font-bold text-white transition hover:bg-[#00b087] disabled:opacity-60"
                >
                  {submitting ? 'Signing in…' : 'Sign in'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <p className="mt-6 text-center font-mono text-xs text-[#6b7280]">
                Don&apos;t have an account?{' '}
                <Link href="/signup" className="font-bold text-[#00a67f] hover:underline">
                  Create free account
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
