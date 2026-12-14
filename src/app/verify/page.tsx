'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { api, ApiClientError } from '@/lib/api';

function VerifyContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { refresh } = useAuth();
  const token = params.get('token');

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email address…');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Missing verification token.');
      return;
    }

    void api
      .verifyEmail(token)
      .then(async () => {
        await refresh();
        setStatus('success');
        setMessage('Your email is verified! Redirecting to your dashboard…');
        setTimeout(() => router.push('/dashboard'), 1500);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(
          err instanceof ApiClientError ? err.message : 'Verification link is invalid or expired.',
        );
      });
  }, [token, refresh, router]);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-sm">
      <div className="bg-[#222429] px-6 py-4 text-center font-mono text-xs font-bold tracking-wider text-white uppercase">
        Email Verification
      </div>
      <div className="p-8 text-center">
        {status === 'loading' && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#00c497]" />
            <h1 className="mt-4 font-mono text-lg font-bold text-[#222429]">Verifying email</h1>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle2 className="mx-auto h-11 w-11 text-[#00c497]" />
            <h1 className="mt-4 font-mono text-lg font-bold text-[#222429]">Email verified</h1>
          </>
        )}
        {status === 'error' && (
          <>
            <XCircle className="mx-auto h-11 w-11 text-red-500" />
            <h1 className="mt-4 font-mono text-lg font-bold text-[#222429]">Verification failed</h1>
          </>
        )}
        <p className="mt-2 text-sm text-[#6b7280]">{message}</p>
        {status === 'error' && (
          <Link
            href="/login"
            className="mt-6 inline-block rounded-full bg-[#00c497] px-6 py-2.5 font-mono text-xs font-bold text-white hover:bg-[#00b087]"
          >
            Back to Login
          </Link>
        )}
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className="flex min-h-[calc(100vh-14rem)] items-center justify-center bg-[#f5f6f8] px-4 py-14">
      <Suspense fallback={<div className="h-48 w-full max-w-md animate-pulse rounded-xl bg-white" />}>
        <VerifyContent />
      </Suspense>
    </div>
  );
}
