'use client';

import Link from 'next/link';
import QRCode from 'qrcode';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  KeyRound,
  LogOut,
  Mail,
  Settings,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { api, ApiClientError, type UserSessionItem } from '@/lib/api';

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading, refresh, logout } = useAuth();
  const [sessions, setSessions] = useState<UserSessionItem[]>([]);
  const [totpSetup, setTotpSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [totpQrDataUrl, setTotpQrDataUrl] = useState<string>('');
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [deleteEmail, setDeleteEmail] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!totpSetup?.otpauthUrl) {
      setTotpQrDataUrl('');
      return;
    }
    void QRCode.toDataURL(totpSetup.otpauthUrl, {
      width: 220,
      margin: 2,
      color: { dark: '#222429', light: '#ffffff' },
    })
      .then(setTotpQrDataUrl)
      .catch(() => setTotpQrDataUrl(''));
  }, [totpSetup]);

  const loadSessions = useCallback(async () => {
    try {
      const res = await api.listSessions();
      setSessions(res.sessions);
    } catch {
      // Handled by auth guard
    }
  }, []);

  useEffect(() => {
    if (user) void loadSessions();
  }, [user, loadSessions]);

  async function handleStart2fa() {
    setError(null);
    try {
      const res = await api.setup2fa();
      setTotpSetup(res);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to start 2FA setup');
    }
  }

  async function handleEnable2fa(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.enable2fa(totpCode);
      setRecoveryCodes(res.recoveryCodes);
      setTotpSetup(null);
      setTotpCode('');
      setNotice('Two-factor authentication is now enabled.');
      await refresh();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Invalid TOTP code');
    }
  }

  async function handleExport() {
    try {
      const data = await api.exportAccountData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'temporamail-account-export.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Export failed');
    }
  }

  async function handleLogoutAll() {
    await api.logoutAll();
    await logout();
    router.push('/login');
  }

  async function handleDeleteAccount(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.deleteAccount(deleteEmail, deletePassword || undefined);
      await logout();
      router.push('/');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Account deletion failed');
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[1040px] px-4 py-16">
        <div className="h-44 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#f5f6f8] px-4 py-20">
        <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-sm">
          <div className="bg-[#222429] px-6 py-4 font-mono text-xs font-bold tracking-wider text-white uppercase">
            Security &amp; Settings
          </div>
          <div className="p-7 text-center">
            <h1 className="font-mono text-lg font-bold text-[#222429]">
              Sign in to access settings
            </h1>
            <Link
              href="/login"
              className="mt-5 inline-flex items-center justify-center rounded-full bg-[#00c497] px-6 py-2.5 font-mono text-xs font-bold text-white hover:bg-[#00b087]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f5f6f8] pb-16">
      {/* Dark Charcoal v2 Header Band */}
      <section className="w-full bg-[#222429] px-4 pt-6 pb-8 text-white sm:px-6">
        <div className="mx-auto flex max-w-[1040px] flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-mono text-2xl font-bold tracking-tight text-white">
              Security &amp; Settings
            </h1>
            <p className="mt-1 font-mono text-xs text-[#9aa0ac]">
              Manage two-factor authentication, active sessions, and account privacy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#32343a] px-4 py-2 font-mono text-xs font-medium text-zinc-200 transition hover:bg-[#3e4149]"
            >
              <Mail className="h-3.5 w-3.5 text-[#00c497]" />
              Saved Inboxes
            </Link>
            <Link
              href="/dashboard/api-keys"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#32343a] px-4 py-2 font-mono text-xs font-medium text-zinc-200 transition hover:bg-[#3e4149]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#00c497]" />
              API Keys
            </Link>
            <Link
              href="/settings"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00c497] px-4 py-2 font-mono text-xs font-bold text-[#18191d]"
            >
              <Settings className="h-3.5 w-3.5" />
              2FA &amp; Settings
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1040px] space-y-6 px-4 pt-8 sm:px-6">
        {notice && (
          <div className="rounded-xl border border-[#00c497]/40 bg-[#00c497]/10 px-4 py-3 font-mono text-xs font-semibold text-[#007a5e]">
            {notice}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-mono text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* Two-Factor Auth */}
        <section className="overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]">
          <div className="flex items-center justify-between bg-[#222429] px-6 py-3.5 text-white">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider uppercase">
              <ShieldCheck className="h-4 w-4 text-[#00c497]" />
              Two-Factor Authentication (TOTP)
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                user.totpEnabled
                  ? 'bg-[#00c497] text-[#18191d]'
                  : 'bg-[#32343a] text-zinc-300'
              }`}
            >
              {user.totpEnabled ? 'Enabled' : 'Not enabled'}
            </span>
          </div>

          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#4b5563]">
                Protect your account with a 6-digit authenticator code (Google Authenticator,
                1Password, Apple Passwords, or Authy).
              </p>
              {!user.totpEnabled && !totpSetup && (
                <button
                  type="button"
                  onClick={() => void handleStart2fa()}
                  className="rounded-full bg-[#00c497] px-5 py-2 font-mono text-xs font-bold text-white transition hover:bg-[#00b087]"
                >
                  Enable 2FA
                </button>
              )}
            </div>

            {totpSetup && (
              <form
                onSubmit={(e) => void handleEnable2fa(e)}
                className="mt-5 space-y-4 border-t border-[#edf0f4] pt-5"
              >
                <p className="text-xs text-[#6b7280]">
                  Scan this QR code with your authenticator app, or copy the manual key below, then
                  enter the 6-digit code to confirm:
                </p>

                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <div className="flex h-48 w-48 shrink-0 items-center justify-center rounded-xl border border-[#e7eaef] bg-white p-2.5 shadow-xs">
                    {totpQrDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={totpQrDataUrl}
                        alt="Authenticator app QR code"
                        className="h-full w-full"
                      />
                    ) : (
                      <span className="font-mono text-xs text-zinc-400">Generating QR...</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-3">
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold tracking-wide text-[#6b7280] uppercase">
                          Manual Setup Key
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(totpSetup.secret);
                            setCopiedSecret(true);
                            setTimeout(() => setCopiedSecret(false), 1800);
                          }}
                          className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#00a67f] hover:underline"
                        >
                          {copiedSecret ? (
                            <>
                              <Check className="h-3 w-3" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy key
                            </>
                          )}
                        </button>
                      </div>
                      <code className="block break-all rounded-xl border border-[#e7eaef] bg-[#f8f9fb] px-3.5 py-2.5 font-mono text-xs font-bold tracking-wider text-[#222429]">
                        {totpSetup.secret}
                      </code>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        value={totpCode}
                        onChange={(e) => setTotpCode(e.target.value)}
                        placeholder="6-digit code"
                        className="w-44 rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-2 font-mono text-sm tracking-widest text-[#222429] outline-none focus:border-[#00c497] focus:bg-white"
                      />
                      <button
                        type="submit"
                        className="rounded-full bg-[#00c497] px-5 py-2 font-mono text-xs font-bold text-white hover:bg-[#00b087]"
                      >
                        Confirm &amp; Enable
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {recoveryCodes && (
              <div className="mt-5 rounded-xl border border-[#ffea00] bg-[#222429] p-4 text-white">
                <p className="font-mono text-xs font-bold text-[#ffea00]">
                  Save these single-use recovery codes now — they will not be shown again:
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-5">
                  {recoveryCodes.map((c) => (
                    <span
                      key={c}
                      className="rounded-lg bg-[#32343a] px-2.5 py-1.5 text-center font-semibold text-white"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Active Sessions */}
        <section className="overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#222429] px-6 py-3.5 text-white">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider uppercase">
              <Smartphone className="h-4 w-4 text-[#00c497]" />
              Active Sessions ({sessions.length})
            </span>
            <button
              type="button"
              onClick={() => void handleLogoutAll()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#32343a] px-3.5 py-1 font-mono text-[11px] font-semibold text-zinc-200 transition hover:bg-red-500/20 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out everywhere
            </button>
          </div>

          <ul className="divide-y divide-[#edf0f4] px-6">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3.5 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#222429]">
                    {s.userAgent || 'Unknown device'}{' '}
                    {s.current && (
                      <span className="ml-1.5 rounded-full bg-[#00c497]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#008f6d]">
                        This device
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#8e94a0]">
                    IP {s.ip} · Last active {new Date(s.lastSeenAt).toLocaleString()}
                  </p>
                </div>
                {!s.current && (
                  <button
                    type="button"
                    onClick={() =>
                      void api.revokeSession(s.id).then(() => {
                        setSessions((prev) => prev.filter((item) => item.id !== s.id));
                      })
                    }
                    className="rounded-full border border-[#dce0e8] px-3 py-1 font-mono text-[11px] font-semibold text-[#4b5563] transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                  >
                    Revoke
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Data Export & Danger Zone */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-xs">
            <div className="bg-[#222429] px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-white uppercase">
              Export Account Data
            </div>
            <div className="p-6">
              <p className="text-xs leading-relaxed text-[#6b7280]">
                Download a JSON archive of your account profile, saved addresses, and API key
                metadata.
              </p>
              <button
                type="button"
                onClick={() => void handleExport()}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#222429] px-5 py-2 font-mono text-xs font-bold text-white transition hover:bg-[#32353d]"
              >
                <Download className="h-3.5 w-3.5 text-[#00c497]" />
                Export JSON
              </button>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-red-200 bg-white shadow-xs">
            <div className="bg-red-600 px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-white uppercase">
              Delete Account
            </div>
            <form onSubmit={(e) => void handleDeleteAccount(e)} className="space-y-3 p-6">
              <p className="text-xs text-[#6b7280]">
                Permanently remove your account, saved addresses, and API keys.
              </p>
              <input
                type="email"
                required
                value={deleteEmail}
                onChange={(e) => setDeleteEmail(e.target.value)}
                placeholder={`Type ${user.email} to confirm`}
                className="w-full rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-2 font-mono text-xs text-[#222429] outline-none focus:border-red-500 focus:bg-white"
              />
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Password (leave blank for Google-only)"
                className="w-full rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-2 font-mono text-xs text-[#222429] outline-none focus:border-red-500 focus:bg-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-5 py-2 font-mono text-xs font-bold text-white transition hover:bg-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete permanently
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
