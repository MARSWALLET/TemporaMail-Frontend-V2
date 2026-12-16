'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, Check, Copy, KeyRound, Mail, Plus, Settings, Trash2, X } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { api, API_BASE_URL, ApiClientError, type ApiKeyItem } from '@/lib/api';

const AVAILABLE_SCOPES = [
  'inbox:create',
  'inbox:read',
  'inbox:delete',
  'messages:read',
] as const;

export default function ApiKeysPage() {
  const { user, loading } = useAuth();
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [name, setName] = useState('');
  const [scopes, setScopes] = useState<string[]>([...AVAILABLE_SCOPES]);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [revealedKeyName, setRevealedKeyName] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const revealBannerRef = useRef<HTMLDivElement | null>(null);

  const loadKeys = useCallback(async () => {
    try {
      const res = await api.listApiKeys();
      setKeys(res.apiKeys);
    } catch {
      // Handled by auth state
    }
  }, []);

  useEffect(() => {
    if (user) void loadKeys();
  }, [user, loadKeys]);

  function toggleScope(scope: string) {
    setScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (scopes.length === 0) {
      setError('Select at least one scope.');
      return;
    }
    setCreating(true);
    setError(null);
    setRevealedKey(null);
    setRevealedKeyName(null);
    setCopiedKey(false);
    try {
      const res = await api.createApiKey(name, scopes);
      setKeys((prev) => [res.apiKey, ...prev]);
      if (res.key) {
        setRevealedKey(res.key);
        setRevealedKeyName(res.apiKey.name);
        setTimeout(() => {
          revealBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
      }
      setName('');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to create API key');
    } finally {
      setCreating(false);
    }
  }

  async function handleRevoke(id: string) {
    try {
      await api.revokeApiKey(id);
      setKeys((prev) =>
        prev.map((k) => (k.id === id ? { ...k, revokedAt: new Date().toISOString() } : k)),
      );
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to revoke API key');
    }
  }

  async function copyRevealed() {
    if (!revealedKey) return;
    try {
      await navigator.clipboard.writeText(revealedKey);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = revealedKey;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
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
            API Keys
          </div>
          <div className="p-7 text-center">
            <h1 className="font-mono text-lg font-bold text-[#222429]">
              Sign in to manage API keys
            </h1>
            <Link
              href="/login"
              className="mt-5 inline-flex items-center justify-center rounded-full bg-[#00c497] px-6 py-2.5 font-mono text-xs font-bold text-white transition hover:bg-[#00b087]"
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
            <h1 className="font-mono text-2xl font-bold tracking-tight text-white">API Keys</h1>
            <p className="mt-1 font-mono text-xs text-[#9aa0ac]">
              Create programmatic keys to generate inboxes and read OTPs from CI/CD or scripts.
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
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00c497] px-4 py-2 font-mono text-xs font-bold text-[#18191d]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              API Keys
            </Link>
            <Link
              href="/settings"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#32343a] px-4 py-2 font-mono text-xs font-medium text-zinc-200 transition hover:bg-[#3e4149]"
            >
              <Settings className="h-3.5 w-3.5 text-[#00c497]" />
              2FA &amp; Settings
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1040px] space-y-6 px-4 pt-8 sm:px-6">
        {/* Newly Created Key Banner */}
        {revealedKey && (
          <div
            ref={revealBannerRef}
            role="alert"
            className="rounded-xl border-2 border-[#00c497] bg-[#222429] p-5 text-white shadow-lg"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#ffea00]" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-bold text-white">
                      {revealedKeyName ? `API Key Created: ${revealedKeyName}` : 'API Key Created'}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#ffea00]">
                      Copy your API key now — for security, it will not be shown again.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRevealedKey(null);
                      setRevealedKeyName(null);
                    }}
                    aria-label="Dismiss key banner"
                    className="rounded-full p-1 text-[#9aa0ac] transition hover:bg-[#32343a] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#3e4149] bg-[#18191d] p-2.5 pl-4">
                  <input
                    type="text"
                    readOnly
                    value={revealedKey}
                    onFocus={(e) => e.currentTarget.select()}
                    aria-label="Generated API key"
                    className="min-w-0 flex-1 bg-transparent font-mono text-xs font-semibold text-[#00c497] outline-none selection:bg-[#00c497]/30"
                  />
                  <button
                    type="button"
                    onClick={() => void copyRevealed()}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#00c497] px-4 py-1.5 font-mono text-xs font-bold text-[#18191d] transition hover:bg-[#00b087]"
                  >
                    {copiedKey ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey ? 'Copied!' : 'Copy key'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Create Key Card */}
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]"
        >
          <div className="bg-[#222429] px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-white uppercase">
            Create a New API Key
          </div>
          <div className="p-6">
            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Key name (e.g. Playwright E2E)"
                className="flex-1 rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-2.5 font-mono text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white"
              />
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#00c497] px-6 py-2.5 font-mono text-xs font-bold text-white transition hover:bg-[#00b087] disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                {creating ? 'Creating…' : 'Generate Key'}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {AVAILABLE_SCOPES.map((scope) => {
                const active = scopes.includes(scope);
                return (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => toggleScope(scope)}
                    className={`rounded-full px-3.5 py-1 font-mono text-xs font-semibold transition ${
                      active
                        ? 'bg-[#222429] text-[#00c497]'
                        : 'border border-[#dce0e8] bg-[#f8f9fb] text-[#6b7280] hover:border-[#222429]'
                    }`}
                  >
                    {scope}
                  </button>
                );
              })}
            </div>
          </div>
        </form>

        {/* Keys Table */}
        <div className="overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]">
          <div className="bg-[#222429] px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-white uppercase">
            Your Keys ({keys.length})
          </div>
          {keys.length === 0 ? (
            <div className="p-12 text-center font-mono text-xs text-[#9aa0ac]">
              <KeyRound className="mx-auto mb-2.5 h-7 w-7 text-[#c5cad3]" />
              No API keys created yet.
            </div>
          ) : (
            <div className="divide-y divide-[#edf0f4]">
              {keys.map((k) => (
                <div
                  key={k.id}
                  className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#222429]">{k.name}</span>
                      <code className="rounded-full bg-[#f5f6f8] px-2.5 py-0.5 font-mono text-xs text-[#4b5563]">
                        {k.keyPrefix}…{k.last4}
                      </code>
                      {k.revokedAt ? (
                        <span className="rounded-full bg-red-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-red-600 uppercase">
                          Revoked
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#00c497]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#008f6d] uppercase">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {k.scopes.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-[#f5f6f8] px-2.5 py-0.5 font-mono text-[11px] text-[#4b5563]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {!k.revokedAt && (
                    <button
                      type="button"
                      onClick={() => void handleRevoke(k.id)}
                      className="inline-flex items-center gap-1.5 self-start rounded-full border border-red-200 bg-red-50 px-4 py-1.5 font-mono text-xs font-bold text-red-700 transition hover:bg-red-100 sm:self-center"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick cURL Example */}
        <div className="overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]">
          <div className="bg-[#222429] px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-white uppercase">
            Quick cURL Example
          </div>
          <div className="p-5">
            <pre className="overflow-x-auto rounded-xl bg-[#222429] p-4 font-mono text-xs text-[#00c497]">
              {`curl -X POST ${API_BASE_URL}/api/v1/inbox \\
  -H "Authorization: Bearer ${revealedKey ?? 'tm_live_YOUR_API_KEY'}" \\
  -H "Content-Type: application/json" \\
  -d '{}'`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
