'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { TURNSTILE_SITE_KEY, TurnstileWidget } from '@/components/TurnstileWidget';
import { api, ApiClientError } from '@/lib/api';
import {
  formatFirebaseAuthError,
  signInWithFirebaseGoogle,
  signOutFirebase,
  signUpWithFirebaseEmail,
} from '@/lib/firebase';

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  if (!pw) return { label: 'At least 10 characters', score: 0, color: 'bg-[#e7eaef]' };
  if (pw.length < 10) return { label: 'Too short (min 10 chars)', score: 1, color: 'bg-red-400' };
  if (pw.length < 14) return { label: 'Good passphrase', score: 2, color: 'bg-[#ffea00]' };
  return { label: 'Strong passphrase', score: 3, color: 'bg-[#00c497]' };
}

export default function SignupPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = getPasswordStrength(password);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setError('Please complete the verification check below first.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const { idToken } = await signUpWithFirebaseEmail(email, password);
      await api.loginWithFirebase(idToken, true, turnstileToken || undefined);
      await refresh();
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiClientError) {
        await signOutFirebase();
        setError(err.message);
      } else {
        setError(formatFirebaseAuthError(err));
      }
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignUp() {
    setSubmitting(true);
    setError(null);
    try {
      const { idToken } = await signInWithFirebaseGoogle();
      await api.loginWithFirebase(idToken, true, turnstileToken || undefined);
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

  return (
    <div className="bg-[#f5f6f8] px-4 py-14 sm:py-20">
      <div className="mx-auto w-full max-w-md overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]">
        <div className="bg-[#222429] px-7 py-5 text-center text-white">
          <h1 className="font-mono text-lg font-bold tracking-tight">
            {sent ? 'Check Your Inbox' : 'Create Free Account'}
          </h1>
          <p className="mt-1 font-mono text-xs text-[#9aa0ac]">
            {sent
              ? 'We sent a single-use verification link.'
              : '24h retention, 3 saved addresses, custom aliases & API keys.'}
          </p>
        </div>

        <div className="p-7">
          {sent ? (
            <div className="py-2 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#00c497]/15 text-[#00a67f]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="text-sm leading-relaxed text-[#4b5563]">
                If <span className="font-semibold text-[#222429]">{email}</span> is eligible, we
                sent a verification link. Open it to activate your account.
              </p>
              <Link
                href="/login"
                className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#00c497] px-6 py-2.5 font-mono text-xs font-bold text-white transition hover:bg-[#00b087]"
              >
                Go to Login
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-mono text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleGoogleSignUp()}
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

              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block font-mono text-xs font-semibold text-[#4b5563]"
                  >
                    Personal email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-3 text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block font-mono text-xs font-semibold text-[#4b5563]"
                  >
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={10}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 10 characters"
                    className="w-full rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-3 text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white"
                  />
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex flex-1 gap-1">
                      {[1, 2, 3].map((idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            strength.score >= idx ? strength.color : 'bg-[#edf0f4]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-[11px] text-[#6b7280]">{strength.label}</span>
                  </div>
                </div>

                <TurnstileWidget
                  onToken={(token) => setTurnstileToken(token)}
                  onExpire={() => setTurnstileToken('')}
                  resetKey={turnstileResetKey}
                  className="flex justify-center pt-1"
                />

                <button
                  type="submit"
                  disabled={submitting || (Boolean(TURNSTILE_SITE_KEY) && !turnstileToken)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#00c497] py-3 font-mono text-xs font-bold text-white transition hover:bg-[#00b087] disabled:opacity-60"
                >
                  {submitting ? 'Creating account…' : 'Create account'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <p className="mt-6 text-center font-mono text-xs text-[#6b7280]">
                Already have an account?{' '}
                <Link href="/login" className="font-bold text-[#00a67f] hover:underline">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
