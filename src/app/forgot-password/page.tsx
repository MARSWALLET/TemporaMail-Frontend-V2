'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { formatFirebaseAuthError, sendFirebasePasswordReset } from '@/lib/firebase';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await sendFirebasePasswordReset(email);
      setSubmitted(true);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-14rem)] items-center justify-center bg-[#f5f6f8] px-4 py-14">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-sm">
        <div className="bg-[#222429] px-6 py-5 text-center text-white">
          <h1 className="font-mono text-lg font-bold">Reset Your Password</h1>
          <p className="mt-1 font-mono text-xs text-[#9aa0ac]">
            Enter your account email and we&apos;ll send a reset link.
          </p>
        </div>

        <div className="p-7">
          {submitted ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#00c497]" />
              <h2 className="mt-4 font-mono text-base font-bold text-[#222429]">
                Check your email
              </h2>
              <p className="mt-2 text-sm text-[#6b7280]">
                If an account exists for <strong className="text-[#222429]">{email}</strong>, we
                sent a single-use password reset link valid for 1 hour.
              </p>
              <Link
                href="/login"
                className="mt-6 inline-block rounded-full bg-[#00c497] px-6 py-2.5 font-mono text-xs font-bold text-white hover:bg-[#00b087]"
              >
                Return to Login
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-mono text-xs font-medium text-red-700">
                  {error}
                </div>
              )}
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#9aa0ac]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-full border border-[#dce0e8] bg-[#f8f9fb] py-3 pr-4 pl-10 text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-[#00c497] py-3 font-mono text-xs font-bold text-white transition hover:bg-[#00b087] disabled:opacity-60"
                >
                  {loading ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
