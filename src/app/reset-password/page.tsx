'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { api, ApiClientError } from '@/lib/api';

function ResetForm() {
  const params = useSearchParams();
  const token = params.get('token') ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) {
      setError('Missing reset token in URL.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.resetPassword(token, newPassword);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to reset password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-sm">
      <div className="bg-[#222429] px-6 py-5 text-center text-white">
        <h1 className="font-mono text-lg font-bold">Choose a New Password</h1>
        <p className="mt-1 font-mono text-xs text-[#9aa0ac]">Minimum 10 characters.</p>
      </div>

      <div className="p-7">
        {done ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-11 w-11 text-[#00c497]" />
            <h2 className="mt-4 font-mono text-base font-bold text-[#222429]">Password updated</h2>
            <p className="mt-2 text-sm text-[#6b7280]">
              All previous sessions have been signed out for security. Sign in with your new
              password.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block rounded-full bg-[#00c497] px-6 py-2.5 font-mono text-xs font-bold text-white hover:bg-[#00b087]"
            >
              Sign in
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
                <Lock className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#9aa0ac]" />
                <input
                  type="password"
                  required
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New strong passphrase"
                  className="w-full rounded-full border border-[#dce0e8] bg-[#f8f9fb] py-3 pr-4 pl-10 text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#00c497] py-3 font-mono text-xs font-bold text-white transition hover:bg-[#00b087] disabled:opacity-60"
              >
                {loading ? 'Updating…' : 'Update password'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-[calc(100vh-14rem)] items-center justify-center bg-[#f5f6f8] px-4 py-14">
      <Suspense fallback={<div className="h-48 w-full max-w-md animate-pulse rounded-xl bg-white" />}>
        <ResetForm />
      </Suspense>
    </div>
  );
}
