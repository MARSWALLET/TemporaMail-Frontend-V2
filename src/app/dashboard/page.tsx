'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Plus,
  RefreshCw,
  Settings,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { buildResponsiveEmailSrcDoc } from '@/lib/emailHtml';
import {
  api,
  ApiClientError,
  type AccountInboxItem,
  type FullMessage,
  type MessageSummary,
} from '@/lib/api';

function extractVerificationLink(links: readonly string[]): string | null {
  if (!links.length) return null;
  const preferred = links.find((url) =>
    /verify|confirm|activate|magic|signin|sign-in|login|auth|reset|token|code|validate/i.test(url),
  );
  return preferred ?? links[0] ?? null;
}

function downloadMessageEml(msg: FullMessage) {
  const safeSubject = (msg.subject || 'message').replace(/[^a-z0-9-_]+/gi, '_').slice(0, 60);
  const eml = [
    `From: ${msg.from}`,
    `To: ${msg.to.join(', ')}`,
    `Subject: ${msg.subject || '(No subject)'}`,
    `Date: ${msg.date}`,
    'MIME-Version: 1.0',
    msg.html ? 'Content-Type: text/html; charset=utf-8' : 'Content-Type: text/plain; charset=utf-8',
    '',
    msg.html || msg.text || '',
  ].join('\r\n');
  const blob = new Blob([eml], { type: 'message/rfc822;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeSubject}.eml`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DashboardPage() {
  const { user, entitlements, loading } = useAuth();
  const [inboxes, setInboxes] = useState<AccountInboxItem[]>([]);
  const [domains, setDomains] = useState<string[]>(['temporamail.site']);
  const [customName, setCustomName] = useState('');
  const [domain, setDomain] = useState('temporamail.site');
  const [ttlMinutes, setTtlMinutes] = useState(1440);

  const [selectedInbox, setSelectedInbox] = useState<AccountInboxItem | null>(null);
  const [messages, setMessages] = useState<MessageSummary[]>([]);
  const [expandedMessageId, setExpandedMessageId] = useState<string | null>(null);
  const [loadingMessageId, setLoadingMessageId] = useState<string | null>(null);
  const [messageCache, setMessageCache] = useState<Record<string, FullMessage>>({});
  const [viewMode, setViewMode] = useState<'html' | 'text'>('html');
  const [showImages, setShowImages] = useState(true);
  const [otpCopiedId, setOtpCopiedId] = useState<string | null>(null);
  const [refreshingMessages, setRefreshingMessages] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [quickGenerating, setQuickGenerating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadInboxes = useCallback(async () => {
    try {
      const [inboxRes, domRes] = await Promise.all([api.listAccountInboxes(), api.getDomains()]);
      setInboxes(inboxRes.inboxes);
      setSelectedInbox((prev) => {
        if (prev && inboxRes.inboxes.some((i) => i.id === prev.id)) return prev;
        return inboxRes.inboxes[0] ?? null;
      });
      if (domRes.domains.length > 0) {
        setDomains(domRes.domains);
        setDomain(domRes.domains[0] ?? 'temporamail.site');
      }
    } catch {
      // Handled by auth guard
    }
  }, []);

  const fetchSelectedMessages = useCallback(async (inboxId: string) => {
    setRefreshingMessages(true);
    try {
      const res = await api.listAccountInboxMessages(inboxId);
      setMessages(res.messages);
    } catch {
      setMessages([]);
    } finally {
      setRefreshingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      void loadInboxes();
    }
  }, [user, loadInboxes]);

  useEffect(() => {
    if (!selectedInbox) {
      setMessages([]);
      setExpandedMessageId(null);
      setMessageCache({});
      return;
    }

    const inboxId = selectedInbox.id;
    setExpandedMessageId(null);
    setMessageCache({});
    void fetchSelectedMessages(inboxId);

    // Subscribe to live SSE notifications for this saved inbox
    let es: EventSource | null = null;
    try {
      es = new EventSource(api.getStreamUrl(selectedInbox.address));
      es.addEventListener('message', () => {
        void fetchSelectedMessages(inboxId);
      });
    } catch {
      // Fall back to polling below
    }

    // Fallback poll every 8 seconds in case SSE reconnects
    const poll = window.setInterval(() => {
      void fetchSelectedMessages(inboxId);
    }, 8000);

    return () => {
      es?.close();
      window.clearInterval(poll);
    };
  }, [selectedInbox, fetchSelectedMessages]);

  async function handleQuickGenerate() {
    setQuickGenerating(true);
    setError(null);
    try {
      const created = await api.createAccountInbox({
        domain,
        ttlMinutes,
      });
      setInboxes((prev) => [created, ...prev]);
      setSelectedInbox(created);
      try {
        await navigator.clipboard.writeText(created.address);
        setCopiedId(created.id);
        setTimeout(() => setCopiedId(null), 1800);
        setToast(`Generated and copied ${created.address}`);
      } catch {
        setToast(`Generated ${created.address}`);
      }
      setTimeout(() => setToast(null), 3500);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not generate temp email');
    } finally {
      setQuickGenerating(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const created = await api.createAccountInbox({
        domain,
        ...(customName.trim() ? { customName: customName.trim() } : {}),
        ttlMinutes,
      });
      setCustomName('');
      setInboxes((prev) => [created, ...prev]);
      setSelectedInbox(created);
      setToast(`Saved ${created.address} to your dashboard`);
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not create address');
    } finally {
      setCreating(false);
    }
  }

  async function handleCopyOtp(msgId: string, code: string) {
    await navigator.clipboard.writeText(code);
    setOtpCopiedId(msgId);
    setTimeout(() => setOtpCopiedId(null), 1600);
  }

  async function handleToggleMessage(msgId: string) {
    if (!selectedInbox) return;
    if (expandedMessageId === msgId) {
      setExpandedMessageId(null);
      return;
    }
    setExpandedMessageId(msgId);
    const cached = messageCache[msgId];
    if (cached) {
      setViewMode(cached.html ? 'html' : 'text');
      return;
    }
    setLoadingMessageId(msgId);
    try {
      const full = await api.getAccountInboxMessage(selectedInbox.id, msgId);
      setMessageCache((prev) => ({ ...prev, [msgId]: full }));
      setViewMode(full.html ? 'html' : 'text');
    } finally {
      setLoadingMessageId((prev) => (prev === msgId ? null : prev));
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.deleteAccountInbox(id);
      setInboxes((prev) => prev.filter((i) => i.id !== id));
      if (selectedInbox?.id === id) setSelectedInbox(null);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not delete address');
    }
  }

  async function handleCopy(item: AccountInboxItem) {
    await navigator.clipboard.writeText(item.address);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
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
            Account Dashboard
          </div>
          <div className="p-7 text-center">
            <h1 className="font-mono text-lg font-bold text-[#222429]">
              Sign in to view your dashboard
            </h1>
            <p className="mt-2 text-sm text-[#6b7280]">
              Save addresses for up to 24 hours, reserve custom names, and manage API keys.
            </p>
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

  const customUsed = inboxes.filter((i) => i.customName).length;

  return (
    <div className="bg-[#f5f6f8] pb-16">
      {/* Dark Charcoal v2 Sub-Hero Band */}
      <section className="w-full bg-[#222429] px-4 pt-6 pb-9 text-white sm:px-6">
        <div className="mx-auto max-w-[1040px]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-mono text-2xl font-bold tracking-tight text-white">
                  Dashboard
                </h1>
                <span className="rounded-full bg-[#ffea00] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#18191d] uppercase">
                  {user.planId} plan
                </span>
              </div>
              <p className="mt-1 font-mono text-xs text-[#9aa0ac]">
                Signed in as <span className="text-white">{user.email}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleQuickGenerate()}
                disabled={quickGenerating}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ffea00] px-4 py-2 font-mono text-xs font-bold text-[#18191d] transition hover:bg-[#f5e000] disabled:opacity-60"
              >
                <Shuffle className={`h-3.5 w-3.5 ${quickGenerating ? 'animate-spin' : ''}`} />
                {quickGenerating ? 'Generating…' : 'Generate Temp Email'}
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00c497] px-4 py-2 font-mono text-xs font-bold text-[#18191d]"
              >
                <Mail className="h-3.5 w-3.5" />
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
                className="inline-flex items-center gap-1.5 rounded-full bg-[#32343a] px-4 py-2 font-mono text-xs font-medium text-zinc-200 transition hover:bg-[#3e4149]"
              >
                <Settings className="h-3.5 w-3.5 text-[#00c497]" />
                2FA &amp; Settings
              </Link>
            </div>
          </div>

          {/* Plan Meter Cards inside Dark Band */}
          {entitlements && (
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="tm2-dashed-box bg-[#282b31]/70 px-5 py-4">
                <p className="font-mono text-[11px] font-semibold tracking-wider text-[#8e94a0] uppercase">
                  Active Addresses
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-white">
                  {inboxes.length}{' '}
                  <span className="text-sm font-normal text-[#8e94a0]">
                    / {entitlements.maxActiveAddresses}
                  </span>
                </p>
              </div>
              <div className="tm2-dashed-box bg-[#282b31]/70 px-5 py-4">
                <p className="font-mono text-[11px] font-semibold tracking-wider text-[#8e94a0] uppercase">
                  Custom Names
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-white">
                  {customUsed}{' '}
                  <span className="text-sm font-normal text-[#8e94a0]">
                    / {entitlements.maxReservedCustomNames}
                  </span>
                </p>
              </div>
              <div className="tm2-dashed-box bg-[#282b31]/70 px-5 py-4">
                <p className="font-mono text-[11px] font-semibold tracking-wider text-[#8e94a0] uppercase">
                  Max Retention
                </p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-[#00c497]">
                  {Math.round(entitlements.maxInboxLifetimeMinutes / 60)}h
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1040px] space-y-6 px-4 pt-8 sm:px-6">
        {/* Create New Saved Address Card */}
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#222429] px-6 py-3.5 font-mono text-xs font-bold tracking-wider text-white uppercase">
            <span>Create or Generate a Saved Address</span>
            <button
              type="button"
              onClick={() => void handleQuickGenerate()}
              disabled={quickGenerating}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#32343a] px-3 py-1 font-mono text-[11px] font-semibold text-[#ffea00] normal-case transition hover:bg-[#3e4149] disabled:opacity-60"
            >
              <Shuffle className="h-3 w-3" />
              {quickGenerating ? 'Generating…' : '1-Click Random'}
            </button>
          </div>
          <div className="p-6">
            <p className="text-xs text-[#6b7280]">
              Generate a random temporary email in one click, or reserve a custom local part (3 to
              30 chars). Addresses created with your API key are also saved here automatically
              unless you pass <code>saveToDashboard: false</code>.
            </p>

            {toast && (
              <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 font-mono text-xs font-medium text-emerald-800">
                {toast}
              </div>
            )}

            {error && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-12">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Custom name (optional, e.g. dev-alerts)"
                className="rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-2.5 font-mono text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white sm:col-span-5"
              />
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-2.5 font-mono text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white sm:col-span-3"
              >
                {domains.map((d) => (
                  <option key={d} value={d}>
                    @{d}
                  </option>
                ))}
              </select>
              <select
                value={ttlMinutes}
                onChange={(e) => setTtlMinutes(Number(e.target.value))}
                className="rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-2.5 font-mono text-sm text-[#222429] outline-none focus:border-[#00c497] focus:bg-white sm:col-span-2"
              >
                <option value={60}>1 hour</option>
                <option value={360}>6 hours</option>
                <option value={1440}>24 hours</option>
              </select>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#00c497] px-5 py-2.5 font-mono text-xs font-bold text-white transition hover:bg-[#00b087] disabled:opacity-60 sm:col-span-2"
              >
                <Plus className="h-4 w-4" />
                {creating ? 'Creating…' : 'Create'}
              </button>
            </div>
          </div>
        </form>

        {/* Saved Inboxes & Messages Split Card */}
        <div className="grid min-h-[400px] overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)] lg:grid-cols-12">
          <div className="border-b border-[#edf0f4] lg:col-span-5 lg:border-r lg:border-b-0">
            <div className="bg-[#222429] px-5 py-3.5 font-mono text-xs font-bold tracking-wider text-white uppercase">
              Your Saved Addresses ({inboxes.length})
            </div>
            {inboxes.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center">
                <Mail className="mb-3 h-9 w-9 text-[#c5cad3]" />
                <p className="font-mono text-sm font-semibold text-[#5a606d]">
                  No saved addresses yet
                </p>
                <p className="mt-1 font-mono text-xs text-[#9aa0ac]">
                  Create one above to keep it for up to 24 hours.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#edf0f4]">
                {inboxes.map((item) => (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-2 px-5 py-3.5 transition ${
                      selectedInbox?.id === item.id ? 'bg-[#00c497]/8' : 'hover:bg-[#f8f9fb]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedInbox(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate font-mono text-sm font-semibold text-[#222429]">
                        {item.address}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#6b7280]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#00c497]" />
                          Expires {new Date(item.expiresAt).toLocaleString()}
                        </span>
                        {item.customName && (
                          <span className="rounded-full bg-[#222429] px-2 py-0.5 font-mono text-[10px] font-bold text-[#ffea00]">
                            Custom
                          </span>
                        )}
                      </div>
                    </button>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void handleCopy(item)}
                        className="rounded-full p-2 text-[#6b7280] transition hover:bg-[#00c497]/15 hover:text-[#00a67f]"
                        title="Copy address"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-4 w-4 text-[#00c497]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        className="rounded-full p-2 text-[#6b7280] transition hover:bg-red-50 hover:text-red-600"
                        title="Delete address"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-col lg:col-span-7">
            <div className="flex items-center justify-between gap-2 bg-[#222429] px-5 py-3.5 font-mono text-xs font-bold tracking-wider text-white uppercase">
              <span className="truncate">
                {selectedInbox ? `${selectedInbox.address} (${messages.length})` : 'Messages'}
              </span>
              {selectedInbox && (
                <button
                  type="button"
                  onClick={() => void fetchSelectedMessages(selectedInbox.id)}
                  disabled={refreshingMessages}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#32343a] px-3 py-1 font-mono text-[11px] font-semibold text-[#00c497] normal-case transition hover:bg-[#3e4149] disabled:opacity-60"
                >
                  <RefreshCw className={`h-3 w-3 ${refreshingMessages ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              )}
            </div>
            <div className="flex-1 p-6">
              {!selectedInbox ? (
                <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
                  <Mail className="mb-2 h-8 w-8 text-[#c5cad3]" />
                  <p className="font-mono text-sm font-semibold text-[#5a606d]">
                    Select an address to view messages
                  </p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
                  <p className="font-mono text-sm font-semibold text-[#222429]">
                    {selectedInbox.address}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#9aa0ac]">No messages received yet.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {messages.map((m) => {
                    const isOpen = expandedMessageId === m.id;
                    const fullMsg = messageCache[m.id] ?? null;
                    const isLoadingThis = loadingMessageId === m.id;
                    const verifyLink = fullMsg ? extractVerificationLink(fullMsg.links) : null;

                    return (
                      <div
                        key={m.id}
                        className={`overflow-hidden rounded-xl border transition ${
                          isOpen
                            ? 'border-[#00c497] bg-white shadow-sm'
                            : 'border-[#e7eaef] bg-white hover:border-[#00c497]/70'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => void handleToggleMessage(m.id)}
                          aria-expanded={isOpen}
                          className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition ${
                            isOpen ? 'bg-[#00c497]/8' : 'hover:bg-[#f8f9fb]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate font-mono text-xs font-bold text-[#00a67f]">
                                {m.from}
                              </span>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {m.hasOtp && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#00c497]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#008f6d]">
                                    <Sparkles className="h-3 w-3" /> OTP
                                  </span>
                                )}
                                <span className="font-mono text-[10px] text-[#9aa0ac]">
                                  {new Date(m.date).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                            </div>
                            <p className="mt-1 truncate text-sm font-semibold text-[#222429]">
                              {m.subject || '(No subject)'}
                            </p>
                          </div>

                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#6b7280] transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#00a67f]' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="border-t border-[#edf0f4] bg-[#f8f9fb] p-4">
                            {isLoadingThis && !fullMsg ? (
                              <div className="flex items-center justify-center gap-2 py-10 font-mono text-xs text-[#6b7280]">
                                <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#00c497]" />
                                Loading message…
                              </div>
                            ) : fullMsg ? (
                              <>
                                <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                                  <span className="font-mono text-[11px] text-[#6b7280]">
                                    {new Date(fullMsg.date).toLocaleString()}
                                  </span>

                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {fullMsg.html && fullMsg.text && (
                                      <div className="inline-flex overflow-hidden rounded-full border border-[#dce0e8] bg-white p-0.5 font-mono text-[11px]">
                                        <button
                                          type="button"
                                          onClick={() => setViewMode('html')}
                                          className={`rounded-full px-2.5 py-0.5 font-semibold transition ${
                                            viewMode === 'html'
                                              ? 'bg-[#222429] text-white'
                                              : 'text-[#6b7280] hover:text-[#222429]'
                                          }`}
                                        >
                                          HTML
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setViewMode('text')}
                                          className={`rounded-full px-2.5 py-0.5 font-semibold transition ${
                                            viewMode === 'text'
                                              ? 'bg-[#222429] text-white'
                                              : 'text-[#6b7280] hover:text-[#222429]'
                                          }`}
                                        >
                                          Text
                                        </button>
                                      </div>
                                    )}

                                    {fullMsg.html && viewMode === 'html' && (
                                      <button
                                        type="button"
                                        onClick={() => setShowImages((v) => !v)}
                                        className="inline-flex items-center gap-1 rounded-full border border-[#dce0e8] bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#374151] transition hover:border-[#00c497] hover:text-[#008f6d]"
                                      >
                                        {showImages ? (
                                          <>
                                            <EyeOff className="h-3 w-3" /> Hide images
                                          </>
                                        ) : (
                                          <>
                                            <Eye className="h-3 w-3" /> Show images
                                          </>
                                        )}
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => downloadMessageEml(fullMsg)}
                                      className="inline-flex items-center gap-1 rounded-full border border-[#dce0e8] bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#374151] transition hover:border-[#00c497] hover:text-[#008f6d]"
                                    >
                                      <Download className="h-3 w-3" /> .eml
                                    </button>
                                  </div>
                                </div>

                                {(fullMsg.otp || verifyLink) && (
                                  <div className="mb-3 flex flex-wrap items-center gap-2">
                                    {fullMsg.otp && (
                                      <button
                                        type="button"
                                        onClick={() => void handleCopyOtp(fullMsg.id, fullMsg.otp!)}
                                        className="inline-flex items-center gap-2 rounded-full bg-[#00c497] px-3.5 py-1.5 font-mono text-xs font-bold text-[#18191d] transition hover:bg-[#00b087]"
                                      >
                                        <Sparkles className="h-3.5 w-3.5" />
                                        OTP: {fullMsg.otp}
                                        {otpCopiedId === fullMsg.id ? (
                                          <Check className="h-3.5 w-3.5" />
                                        ) : (
                                          <Copy className="h-3.5 w-3.5" />
                                        )}
                                      </button>
                                    )}

                                    {verifyLink && (
                                      <a
                                        href={verifyLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#222429] px-3.5 py-1.5 font-mono text-xs font-bold text-white transition hover:bg-[#32343a]"
                                      >
                                        <ExternalLink className="h-3.5 w-3.5 text-[#00c497]" />
                                        Open Verification Link
                                      </a>
                                    )}
                                  </div>
                                )}

                                {fullMsg.html && viewMode === 'html' ? (
                                  <iframe
                                    title={`Message ${fullMsg.subject || fullMsg.id}`}
                                    sandbox="allow-popups allow-popups-to-escape-sandbox"
                                    srcDoc={buildResponsiveEmailSrcDoc(fullMsg.html, showImages)}
                                    className="h-[52vh] min-h-[320px] max-h-[640px] w-full rounded-lg border border-[#e7eaef] bg-white"
                                  />
                                ) : fullMsg.text ? (
                                  <pre className="max-h-[480px] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-[#e7eaef] bg-white p-4 font-sans text-xs leading-relaxed text-[#374151]">
                                    {fullMsg.text}
                                  </pre>
                                ) : (
                                  <p className="font-mono text-xs text-[#9aa0ac]">
                                    (Empty message body)
                                  </p>
                                )}
                              </>
                            ) : (
                              <p className="py-4 text-center font-mono text-xs text-red-600">
                                Could not load message body.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
