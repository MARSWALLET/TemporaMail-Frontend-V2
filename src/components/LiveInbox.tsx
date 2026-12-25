'use client';

import Link from 'next/link';
import QRCode from 'qrcode';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Paperclip,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  api,
  ApiClientError,
  type CreatedInbox,
  type FullMessage,
  type MessageSummary,
} from '@/lib/api';
import { extractVerificationLink } from '@/lib/linkExtractor';
import { TURNSTILE_SITE_KEY, TurnstileWidget } from '@/components/TurnstileWidget';

const STORAGE_KEY = 'temporamail_v2_active_inbox';

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function playArrivalChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const tone = (freq: number, start: number, dur: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };
    tone(587.33, now, 0.14);
    tone(880, now + 0.11, 0.22);
    setTimeout(() => void ctx.close(), 480);
  } catch {
    // Ignore WebAudio autoplay blocks
  }
}

function downloadMessageAsEml(msg: FullMessage): void {
  const headers = [
    `From: ${msg.from}`,
    `To: ${msg.to.join(', ')}`,
    `Subject: ${msg.subject}`,
    `Date: ${new Date(msg.date).toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
  ].join('\r\n');
  const eml = `${headers}\r\n\r\n${msg.text || msg.html}`;
  const blob = new Blob([eml], { type: 'message/rfc822' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(msg.subject || 'message').replace(/[^a-z0-9-_]+/gi, '_').slice(0, 40)}.eml`;
  a.click();
  URL.revokeObjectURL(url);
}

export function LiveInbox() {
  const [domains, setDomains] = useState<string[]>(['temporamail.site']);
  const [selectedDomain, setSelectedDomain] = useState<string>('temporamail.site');
  const [inbox, setInbox] = useState<CreatedInbox | null>(null);
  const [messages, setMessages] = useState<MessageSummary[]>([]);
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);
  const [fullMessage, setFullMessage] = useState<FullMessage | null>(null);
  const [viewMode, setViewMode] = useState<'html' | 'text'>('html');
  const [showRemoteImages, setShowRemoteImages] = useState<boolean>(false);

  const [streamStatus, setStreamStatus] = useState<'connecting' | 'live' | 'offline'>('connecting');
  const [msLeft, setMsLeft] = useState<number>(0);
  const [loadingInbox, setLoadingInbox] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<boolean>(false);
  const [copiedAddr, setCopiedAddr] = useState<boolean>(false);
  const [copiedOtp, setCopiedOtp] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [autoCopyOtp, setAutoCopyOtp] = useState<boolean>(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);
  const [autoCopiedToast, setAutoCopiedToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const soundEnabledRef = useRef(true);
  const autoCopyOtpRef = useRef(true);
  const notificationsEnabledRef = useRef(false);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);
  useEffect(() => {
    autoCopyOtpRef.current = autoCopyOtp;
  }, [autoCopyOtp]);
  useEffect(() => {
    notificationsEnabledRef.current = notificationsEnabled;
  }, [notificationsEnabled]);

  // Modals
  const [qrOpen, setQrOpen] = useState<boolean>(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [changeOpen, setChangeOpen] = useState<boolean>(false);
  const [aliasInput, setAliasInput] = useState<string>('');
  const [changeDomain, setChangeDomain] = useState<string>('temporamail.site');
  const [changeError, setChangeError] = useState<string | null>(null);
  const [changeBusy, setChangeBusy] = useState<boolean>(false);

  // Cloudflare Turnstile
  const [turnstileResetKey, setTurnstileResetKey] = useState<number>(0);
  const [awaitingTurnstile, setAwaitingTurnstile] = useState<boolean>(false);
  const turnstileTokenRef = useRef<string | null>(null);
  const pendingDomainRef = useRef<string | undefined | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  // Reset tab title on focus
  useEffect(() => {
    const resetTitle = () => {
      document.title = 'TemporaMail — Disposable Temporary Email';
    };
    window.addEventListener('focus', resetTitle);
    return () => {
      window.removeEventListener('focus', resetTitle);
      resetTitle();
    };
  }, []);

  // Generate QR code when modal opens
  useEffect(() => {
    if (!qrOpen || !inbox) return;
    void QRCode.toDataURL(inbox.address, {
      width: 240,
      margin: 2,
      color: { dark: '#222429', light: '#ffffff' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [qrOpen, inbox]);

  const refreshMessages = useCallback(async (address: string) => {
    setRefreshing(true);
    try {
      const res = await api.listMessages(address);
      setMessages(res.messages);
    } catch {
      // Handled by SSE/status
    } finally {
      setTimeout(() => setRefreshing(false), 350);
    }
  }, []);

  const allocateInbox = useCallback(async (domain?: string) => {
    if (TURNSTILE_SITE_KEY && !turnstileTokenRef.current) {
      pendingDomainRef.current = domain ?? '';
      setAwaitingTurnstile(true);
      setLoadingInbox(true);
      setError(null);
      return;
    }

    const tokenToUse = turnstileTokenRef.current ?? undefined;
    if (tokenToUse) {
      turnstileTokenRef.current = null;
      setTurnstileResetKey((k) => k + 1);
    }

    setAwaitingTurnstile(false);
    setLoadingInbox(true);
    setError(null);
    setSelectedMsgId(null);
    setFullMessage(null);
    setMessages([]);

    try {
      const created = await api.createInbox({
        ...(domain ? { domain } : {}),
        ...(tokenToUse ? { turnstileToken: tokenToUse } : {}),
      });
      setInbox(created);
      const d = created.address.split('@')[1];
      if (d) {
        setSelectedDomain(d);
        setChangeDomain(d);
      }
      setMsLeft(Math.max(0, Date.parse(created.expiresAt) - Date.now()));
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(created));
      } catch {
        // Ignore storage errors
      }
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Could not connect to TemporaMail API. Make sure the backend is running.',
      );
      setStreamStatus('offline');
    } finally {
      setLoadingInbox(false);
    }
  }, []);

  const handleTurnstileToken = useCallback(
    (token: string) => {
      turnstileTokenRef.current = token;
      if (pendingDomainRef.current !== null) {
        const domainArg = pendingDomainRef.current || undefined;
        pendingDomainRef.current = null;
        void allocateInbox(domainArg);
      }
    },
    [allocateInbox],
  );

  // Initial boot: fetch domains & hydrate or create inbox
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const d = await api.getDomains();
        if (!cancelled && d.domains.length > 0) {
          setDomains(d.domains);
          const first = d.domains[0] ?? 'temporamail.site';
          setSelectedDomain(first);
          setChangeDomain(first);
        }
      } catch {
        // Keep default domain
      }

      if (cancelled) return;

      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as CreatedInbox;
          if (saved.address && Date.parse(saved.expiresAt) > Date.now() + 5000) {
            try {
              const status = await api.getInboxStatus(saved.address);
              if (!cancelled) {
                const hydrated: CreatedInbox = { ...saved, expiresAt: status.expiresAt };
                setInbox(hydrated);
                const d = saved.address.split('@')[1];
                if (d) {
                  setSelectedDomain(d);
                  setChangeDomain(d);
                }
                setMsLeft(Math.max(0, Date.parse(status.expiresAt) - Date.now()));
                await refreshMessages(saved.address);
                setLoadingInbox(false);
                return;
              }
            } catch {
              sessionStorage.removeItem(STORAGE_KEY);
            }
          }
        }
      } catch {
        // Ignore storage errors
      }

      if (!cancelled) {
        await allocateInbox();
      }
    }

    void init();
    return () => {
      cancelled = true;
    };
  }, [allocateInbox, refreshMessages]);

  // Countdown tick
  useEffect(() => {
    if (!inbox) return;
    const expiresMs = Date.parse(inbox.expiresAt);
    const tick = () => setMsLeft(Math.max(0, expiresMs - Date.now()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [inbox]);

  // Live SSE subscription
  useEffect(() => {
    if (!inbox) return;

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setStreamStatus('connecting');
    const es = new EventSource(api.getStreamUrl(inbox.address));
    eventSourceRef.current = es;

    es.onopen = () => setStreamStatus('live');

    es.addEventListener('message', (event: MessageEvent) => {
      try {
        const summary = JSON.parse(String(event.data)) as MessageSummary;
        setMessages((prev) => {
          if (prev.some((m) => m.id === summary.id)) return prev;
          return [summary, ...prev];
        });
        if (soundEnabledRef.current) {
          playArrivalChime();
        }
        if (summary.hasOtp) {
          void api
            .getMessage(inbox.address, summary.id)
            .then((full) => {
              document.title = full.otp
                ? `(${full.otp}) New OTP | TemporaMail`
                : '(1) New Mail | TemporaMail';
              if (full.otp && autoCopyOtpRef.current && navigator.clipboard) {
                void navigator.clipboard
                  .writeText(full.otp)
                  .then(() => {
                    setAutoCopiedToast(`Auto-copied OTP: ${full.otp}`);
                    setTimeout(() => setAutoCopiedToast(null), 3500);
                  })
                  .catch(() => {});
              }
              if (
                notificationsEnabledRef.current &&
                'Notification' in window &&
                Notification.permission === 'granted'
              ) {
                new Notification(full.otp ? `OTP Code: ${full.otp}` : 'New TemporaMail Message', {
                  body: `${summary.from}: ${summary.subject || '(No subject)'}`,
                  icon: '/icons/icon-192.png',
                });
              }
            })
            .catch(() => {
              document.title = '(1) New Mail | TemporaMail';
            });
        } else {
          document.title = `(1) ${summary.subject || 'New Mail'} | TemporaMail`;
          if (
            notificationsEnabledRef.current &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            new Notification('New TemporaMail Message', {
              body: `${summary.from}: ${summary.subject || '(No subject)'}`,
              icon: '/icons/icon-192.png',
            });
          }
        }
      } catch {
        void refreshMessages(inbox.address);
      }
    });

    es.addEventListener('expired', () => {
      setStreamStatus('offline');
      setMsLeft(0);
    });

    es.onerror = () => setStreamStatus('connecting');

    // Background fallback poll every 8s (only when tab is visible) in case a proxy buffers SSE
    const pollTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void api
          .listMessages(inbox.address)
          .then((res) => setMessages(res.messages))
          .catch(() => {});
      }
    }, 8000);

    return () => {
      window.clearInterval(pollTimer);
      es.close();
      eventSourceRef.current = null;
    };
  }, [inbox, refreshMessages]);

  async function handleCopyAddress() {
    if (!inbox) return;
    try {
      await navigator.clipboard.writeText(inbox.address);
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  async function handleCopyOtp(otp: string) {
    try {
      await navigator.clipboard.writeText(otp);
      setCopiedOtp(true);
      setTimeout(() => setCopiedOtp(false), 1800);
    } catch {
      // Ignore
    }
  }

  async function handleExtend() {
    if (!inbox) return;
    try {
      const res = await api.extendInbox(inbox.address, inbox.ownerToken, 10);
      const updated: CreatedInbox = { ...inbox, expiresAt: res.expiresAt };
      setInbox(updated);
      setMsLeft(Math.max(0, Date.parse(res.expiresAt) - Date.now()));
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
    } catch (err) {
      if (err instanceof ApiClientError) setError(err.message);
    }
  }

  async function handleDeleteInbox() {
    if (inbox) {
      try {
        await api.deleteInbox(inbox.address, inbox.ownerToken);
      } catch {
        // Continue to allocate a fresh address
      }
    }
    await allocateInbox(selectedDomain);
  }

  async function handleOpenMessage(msgId: string) {
    if (!inbox) return;
    setSelectedMsgId(msgId);
    setLoadingMessage(true);
    setShowRemoteImages(false);
    try {
      const full = await api.getMessage(inbox.address, msgId);
      setFullMessage(full);
      const hasVisibleHtml =
        Boolean(full.html) &&
        (full.html.replace(/<[^>]+>/g, '').trim().length > 0 || full.html.includes('<img'));
      setViewMode(hasVisibleHtml ? 'html' : 'text');
    } catch {
      setError('Could not load message contents.');
    } finally {
      setLoadingMessage(false);
    }
  }

  async function handleDeleteMessage(msgId: string) {
    if (!inbox) return;
    try {
      await api.deleteMessage(inbox.address, msgId, inbox.ownerToken);
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      if (selectedMsgId === msgId) {
        setSelectedMsgId(null);
        setFullMessage(null);
      }
    } catch (err) {
      if (err instanceof ApiClientError) setError(err.message);
    }
  }

  async function handleChangeSubmit(e: FormEvent) {
    e.preventDefault();
    setChangeError(null);
    const cleaned = aliasInput.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');

    if (!cleaned) {
      setChangeOpen(false);
      await allocateInbox(changeDomain);
      return;
    }

    if (cleaned.length < 3) {
      setChangeError('Custom alias must be at least 3 characters.');
      return;
    }

    setChangeBusy(true);
    try {
      const created = await api.createAccountInbox({
        domain: changeDomain,
        customName: cleaned,
      });
      const nextInbox: CreatedInbox = {
        address: created.address,
        expiresAt: created.expiresAt,
        ownerToken: inbox?.ownerToken ?? '',
      };
      setInbox(nextInbox);
      setSelectedDomain(changeDomain);
      setSelectedMsgId(null);
      setFullMessage(null);
      setMessages([]);
      setMsLeft(Math.max(0, Date.parse(created.expiresAt) - Date.now()));
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextInbox));
      } catch {
        // Ignore
      }
      setChangeOpen(false);
      setAliasInput('');
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setChangeError('Custom aliases require a free account. Leave blank for a random address, or sign in.');
      } else if (err instanceof ApiClientError) {
        setChangeError(err.message);
      } else {
        setChangeError('Could not change address right now.');
      }
    } finally {
      setChangeBusy(false);
    }
  }

  const verificationLink = useMemo(() => {
    if (!fullMessage) return null;
    return extractVerificationLink(fullMessage.html, fullMessage.text);
  }, [fullMessage]);

  const hasHiddenRemoteImages = useMemo(() => {
    if (!fullMessage?.html) return false;
    return fullMessage.html.includes('data-remote-src=');
  }, [fullMessage]);

  const renderedEmailHtml = useMemo(() => {
    if (!fullMessage?.html) return '';
    if (!showRemoteImages) return fullMessage.html;
    return fullMessage.html.replace(
      /\bdata-remote-src=(["'])(https?:\/\/[^"']+)\1/gi,
      'src=$1$2$1',
    );
  }, [fullMessage, showRemoteImages]);

  return (
    <div>
      {/* 1. Seamless Dark Charcoal Hero & Dashed Address Box */}
      <section className="w-full bg-[#222429] px-4 pt-5 pb-10 text-white sm:px-6 sm:pt-7 sm:pb-12">
        <div className="mx-auto max-w-[600px]">
          <div className="tm2-dashed-box px-5 py-7 text-center sm:px-9 sm:py-8">
            <h1 className="font-mono text-[17px] font-bold tracking-tight text-white sm:text-[19px]">
              Your Temporary Email Address
            </h1>

            {/* Desktop layout: pill input with tucked QR circle + external emerald Copy circle */}
            <div className="mt-6 hidden items-center justify-center gap-3 sm:flex">
              <div className="flex h-[54px] w-full max-w-[390px] items-center rounded-full bg-[#32343a] pl-5 pr-1.5">
                <span className="min-w-0 flex-1 truncate text-left text-[15px] font-medium text-white select-all">
                  {loadingInbox
                    ? awaitingTurnstile
                      ? 'Verifying browser...'
                      : 'Loading...'
                    : inbox?.address ?? 'Unavailable'}
                </span>
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  disabled={!inbox}
                  title="Show QR code"
                  aria-label="Show QR code"
                  className="ml-2 inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[#4b4e56] text-white transition hover:bg-[#5b5f69] disabled:opacity-50"
                >
                  <QrCode className="h-[19px] w-[19px]" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyAddress()}
                disabled={!inbox}
                title={copiedAddr ? 'Copied!' : 'Copy to clipboard'}
                aria-label="Copy email address"
                className="inline-flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full bg-[#00c497] text-white shadow-md transition hover:bg-[#00b087] active:scale-95 disabled:opacity-50"
              >
                {copiedAddr ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
              </button>
            </div>

            {/* Mobile layout: full-width pill input + 2-column QR & Copy row below */}
            <div className="mt-5 space-y-3 sm:hidden">
              <div className="flex h-[52px] w-full items-center justify-center rounded-full bg-[#32343a] px-4">
                <span className="truncate text-[15px] font-medium text-white select-all">
                  {loadingInbox
                    ? awaitingTurnstile
                      ? 'Verifying browser...'
                      : 'Loading...'
                    : inbox?.address ?? 'Unavailable'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  disabled={!inbox}
                  className="inline-flex h-[46px] items-center justify-center gap-2 rounded-full bg-[#4b4e56] font-sans text-sm font-medium text-white transition hover:bg-[#5b5f69] disabled:opacity-50"
                >
                  <QrCode className="h-4 w-4" />
                  <span>QR code</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyAddress()}
                  disabled={!inbox}
                  className="inline-flex h-[46px] items-center justify-center gap-2 rounded-full bg-[#00c497] font-sans text-sm font-semibold text-white transition hover:bg-[#00b087] disabled:opacity-50"
                >
                  {copiedAddr ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Turnstile container (auto-runs invisibly when pre-warming, visible when verifying) */}
            {TURNSTILE_SITE_KEY && (
              <div
                className={
                  awaitingTurnstile || error
                    ? 'mt-4 flex justify-center'
                    : 'pointer-events-none h-0 overflow-hidden opacity-0'
                }
              >
                <TurnstileWidget
                  onToken={handleTurnstileToken}
                  onExpire={() => {
                    turnstileTokenRef.current = null;
                  }}
                  resetKey={turnstileResetKey}
                  size="compact"
                />
              </div>
            )}
          </div>

          {/* 3-line centered muted monospace description */}
          <p className="mx-auto mt-6 max-w-[540px] text-center font-mono text-[12px] leading-[1.7] text-[#8e94a0]">
            Forget about spam, advertising mailings, hacking and attacking robots. Keep your real
            mailbox clean and secure. TemporaMail provides temporary, secure, anonymous, free,
            disposable email address.
          </p>

          {/* Compact live status + timer strip */}
          {inbox && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 font-mono text-[11px] text-[#9aa0ac]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2c2f36] px-2.5 py-1">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    streamStatus === 'live'
                      ? 'animate-pulse bg-[#00c497]'
                      : streamStatus === 'connecting'
                        ? 'bg-amber-400'
                        : 'bg-red-400'
                  }`}
                />
                {streamStatus === 'live'
                  ? 'Live SSE'
                  : streamStatus === 'connecting'
                    ? 'Connecting'
                    : 'Offline'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2c2f36] px-2.5 py-1">
                <Clock className="h-3 w-3 text-[#00c497]" />
                {formatCountdown(msLeft)}
              </span>
              <button
                type="button"
                onClick={() => void handleExtend()}
                className="inline-flex items-center gap-1 rounded-full bg-[#2c2f36] px-2.5 py-1 text-zinc-200 transition hover:bg-[#383c45]"
              >
                <Plus className="h-3 w-3 text-[#00c497]" />
                10 min
              </button>
              <button
                type="button"
                onClick={() => setAutoCopyOtp((v) => !v)}
                title="Automatically copy 6-digit OTP to clipboard when email arrives"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                  autoCopyOtp
                    ? 'bg-[#00c497]/20 text-[#00c497]'
                    : 'bg-[#2c2f36] text-[#9aa0ac] hover:text-zinc-200'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                Auto-Copy OTP
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((v) => !v)}
                title={soundEnabled ? 'Mute arrival sound' : 'Enable arrival sound'}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                  soundEnabled
                    ? 'bg-[#2c2f36] text-zinc-200'
                    : 'bg-[#2c2f36] text-[#6b7280]'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-3 w-3 text-[#00c497]" />
                ) : (
                  <VolumeX className="h-3 w-3" />
                )}
                Chime
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (typeof window === 'undefined' || !('Notification' in window)) return;
                  if (notificationsEnabled) {
                    setNotificationsEnabled(false);
                    return;
                  }
                  if (Notification.permission === 'granted') {
                    setNotificationsEnabled(true);
                    return;
                  }
                  const perm = await Notification.requestPermission();
                  if (perm === 'granted') setNotificationsEnabled(true);
                }}
                title="Browser desktop alerts"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                  notificationsEnabled
                    ? 'bg-[#00c497]/20 text-[#00c497]'
                    : 'bg-[#2c2f36] text-[#9aa0ac] hover:text-zinc-200'
                }`}
              >
                <Bell className="h-3 w-3" />
                Alerts
              </button>
              {autoCopiedToast && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#00c497] px-2.5 py-1 font-bold text-[#18191d]">
                  <Check className="h-3 w-3" />
                  {autoCopiedToast}
                </span>
              )}
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </section>

      {/* 2. White Action Bar Band (1x4 desktop, 2x2 mobile) */}
      <section className="w-full border-b border-[#e6e9ef] bg-white px-4 py-6 sm:px-6">
        <div className="mx-auto grid max-w-[340px] grid-cols-2 gap-3.5 sm:flex sm:max-w-[760px] sm:flex-wrap sm:items-center sm:justify-center sm:gap-5">
          <button
            type="button"
            onClick={() => void handleCopyAddress()}
            disabled={!inbox}
            className="tm2-action-pill inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full px-5 font-mono text-[13px] font-medium text-[#222429] disabled:opacity-50 sm:w-[160px]"
          >
            {copiedAddr ? (
              <>
                <Check className="h-4 w-4 text-[#00c497]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#222429]" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => inbox && void refreshMessages(inbox.address)}
            disabled={!inbox}
            className="tm2-action-pill inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full px-5 font-mono text-[13px] font-medium text-[#222429] disabled:opacity-50 sm:w-[160px]"
          >
            <RefreshCw className={`h-4 w-4 text-[#222429] ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setChangeError(null);
              setChangeDomain(selectedDomain);
              setChangeOpen(true);
            }}
            className="tm2-action-pill inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full px-5 font-mono text-[13px] font-medium text-[#222429] sm:w-[160px]"
          >
            <Pencil className="h-4 w-4 text-[#222429]" />
            <span>Change</span>
          </button>

          <button
            type="button"
            onClick={() => void handleDeleteInbox()}
            disabled={loadingInbox}
            className="tm2-action-pill inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full px-5 font-mono text-[13px] font-medium text-[#222429] disabled:opacity-50 sm:w-[160px]"
          >
            <X className="h-4 w-4 stroke-[2.5] text-[#222429]" />
            <span>Delete</span>
          </button>
        </div>
      </section>

      {/* 3. Centered White Inbox Card on #F5F6F8 Body */}
      <section className="mx-auto max-w-[820px] px-4 pt-8 pb-4 sm:px-6">
        <div className="overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]">
          {/* Dark #222429 Inbox Header Bar */}
          {fullMessage ? (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#222429] px-5 py-3.5 text-white">
              <button
                type="button"
                onClick={() => {
                  setSelectedMsgId(null);
                  setFullMessage(null);
                }}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider uppercase transition hover:text-[#00c497]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to list
              </button>

              <div className="flex items-center gap-2">
                {fullMessage.html && (
                  <div className="inline-flex rounded-full bg-[#32343a] p-0.5 text-[11px] font-mono">
                    <button
                      type="button"
                      onClick={() => setViewMode('html')}
                      className={`rounded-full px-2.5 py-0.5 ${
                        viewMode === 'html' ? 'bg-[#00c497] font-bold text-[#18191d]' : 'text-zinc-300'
                      }`}
                    >
                      HTML
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('text')}
                      className={`rounded-full px-2.5 py-0.5 ${
                        viewMode === 'text' ? 'bg-[#00c497] font-bold text-[#18191d]' : 'text-zinc-300'
                      }`}
                    >
                      TEXT
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => downloadMessageAsEml(fullMessage)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#32343a] px-2.5 py-1 font-mono text-[11px] text-zinc-200 hover:bg-[#41444c]"
                >
                  <Download className="h-3 w-3" />
                  .eml
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteMessage(fullMessage.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#32343a] px-2.5 py-1 font-mono text-[11px] text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#222429] px-6 py-4 font-mono text-xs font-bold tracking-wider text-white uppercase">
              <div className="hidden grid-cols-12 items-center sm:grid">
                <span className="col-span-4">SENDER</span>
                <span className="col-span-6 text-center">SUBJECT</span>
                <span className="col-span-2 text-right">VIEW</span>
              </div>
              <div className="sm:hidden">INBOX</div>
            </div>
          )}

          {/* Body: Loading / Open Message / Empty State / Message List */}
          {loadingMessage ? (
            <div className="flex min-h-[280px] items-center justify-center font-mono text-sm text-[#8e94a0]">
              Loading message...
            </div>
          ) : fullMessage ? (
            <div className="p-5 sm:p-6">
              <div className="border-b border-[#edf0f4] pb-4">
                <h2 className="text-lg font-bold text-[#222429]">
                  {fullMessage.subject || '(No subject)'}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b7280]">
                  <span>
                    From: <strong className="text-[#222429]">{fullMessage.from}</strong>
                  </span>
                  <span>{new Date(fullMessage.date).toLocaleString()}</span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
                    <ShieldCheck className="h-3 w-3" />
                    Sanitized HTML · Trackers blocked
                  </span>
                  {(hasHiddenRemoteImages || fullMessage.hasRemoteContent) && viewMode === 'html' && (
                    <button
                      type="button"
                      onClick={() => setShowRemoteImages((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-2.5 py-0.5 font-mono font-semibold text-[#222429] transition hover:border-[#00c497] hover:text-[#008f6d]"
                    >
                      <ImageIcon className="h-3 w-3 text-[#00c497]" />
                      {showRemoteImages ? 'Hide remote images' : 'Show images'}
                    </button>
                  )}
                </div>

                {/* OTP + Verification Link Bar */}
                {(fullMessage.otp || verificationLink) && (
                  <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                    {fullMessage.otp && (
                      <div className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-[#00c497]/30 bg-[#00c497]/8 px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-[#00a67f]" />
                          <span className="font-mono text-xs text-[#4b5563]">OTP</span>
                          <span className="font-mono text-base font-bold tracking-widest text-[#111827]">
                            {fullMessage.otp}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCopyOtp(fullMessage.otp!)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#00c497] px-3 py-1 font-mono text-xs font-bold text-white hover:bg-[#00b087]"
                        >
                          {copiedOtp ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedOtp ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    )}

                    {verificationLink && (
                      <div className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-[#e5e7eb] bg-[#f8f9fb] px-4 py-2.5">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#222429]">
                            <Link2 className="h-3.5 w-3.5 shrink-0 text-[#00a67f]" />
                            <span className="truncate">{verificationLink.label}</span>
                          </div>
                          <div className="truncate font-mono text-[11px] text-[#6b7280]">
                            {verificationLink.domain}
                          </div>
                        </div>
                        <a
                          href={verificationLink.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#222429] px-3 py-1 font-mono text-xs font-semibold text-white hover:bg-[#32353d]"
                        >
                          Open
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {fullMessage.attachments.length > 0 && inbox && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {fullMessage.attachments.map((att) => (
                      <a
                        key={att.index}
                        href={api.getAttachmentUrl(inbox.address, fullMessage.id, att.index)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e7eb] bg-[#f8f9fb] px-3 py-1 text-xs font-medium text-[#374151] hover:border-[#00c497]"
                      >
                        <Paperclip className="h-3.5 w-3.5" />
                        <span className="max-w-[160px] truncate">{att.filename}</span>
                        <span className="text-[#9ca3af]">({formatBytes(att.size)})</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4">
                {viewMode === 'html' && renderedEmailHtml ? (
                  <iframe
                    title="Email content"
                    sandbox="allow-popups allow-popups-to-escape-sandbox"
                    srcDoc={`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box;}html,body{margin:0;padding:0;width:100%;overflow-x:hidden;background:#ffffff;color:#222429;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;line-height:1.65;}body{padding:16px;word-break:break-word;overflow-wrap:anywhere;}a{color:#00a67f;word-break:break-all;}p{margin:0 0 12px;}h1,h2,h3,h4{margin:16px 0 8px;line-height:1.3;color:#111827;}table{max-width:100% !important;width:auto !important;border-collapse:collapse;}td,th{max-width:100%;padding:4px 6px;vertical-align:top;word-break:break-word;}blockquote{margin:12px 0;padding:10px 14px;border-left:3px solid #00c497;background:#f8f9fb;border-radius:0 8px 8px 0;color:#4b5563;}hr{border:none;border-top:1px solid #e5e7eb;margin:16px 0;}pre,code{white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,Menlo,monospace;font-size:12.5px;}img{max-width:100% !important;height:auto !important;border-radius:6px;display:inline-block;}img:not([src]),img[src=""]{display:none !important;}</style></head><body>${renderedEmailHtml}</body></html>`}
                    className="h-[60vh] min-h-[420px] max-h-[760px] w-full rounded-lg border border-[#edf0f4] bg-white"
                  />
                ) : (
                  <pre className="max-h-[70vh] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-[#edf0f4] bg-[#f8f9fb] p-4 font-sans text-sm leading-relaxed text-[#222429]">
                    {fullMessage.text || '(Empty message body)'}
                  </pre>
                )}
              </div>
            </div>
          ) : messages.length === 0 ? (
            /* Iconic Empty State matching Temp-Mail */
            <div className="flex min-h-[290px] flex-col items-center justify-center px-6 py-14 text-center">
              <div className="relative mb-5 flex h-20 w-20 items-center justify-center">
                <svg
                  viewBox="0 0 80 80"
                  fill="none"
                  className="h-20 w-20 text-[#d8dce3]"
                  aria-hidden="true"
                >
                  <path
                    d="M40 8 A32 32 0 1 1 12 24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M11 14 L12 25 L23 23"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="absolute flex h-10 w-12 items-center justify-center rounded-md bg-[#9ca3af]/30">
                  <svg viewBox="0 0 36 26" className="h-6 w-8" fill="none" aria-hidden="true">
                    <rect x="1" y="2" width="34" height="22" rx="3" fill="#c5cad3" />
                    <path d="M2 4L18 15L34 4" fill="#9ea5b2" />
                  </svg>
                </div>
              </div>
              <p className="font-mono text-[15px] font-semibold text-[#5a606d]">
                Your inbox is empty
              </p>
              <p className="mt-1.5 font-mono text-xs text-[#9aa0ac]">
                Waiting for incoming emails
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#edf0f4]">
              {messages.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => void handleOpenMessage(m.id)}
                    className="grid w-full grid-cols-12 items-center gap-3 px-6 py-4 text-left transition hover:bg-[#f8fafc]"
                  >
                    <div className="col-span-10 sm:col-span-4">
                      <p className="truncate text-sm font-semibold text-[#222429]">{m.from}</p>
                      <p className="mt-0.5 text-[11px] text-[#8e94a0] sm:hidden">
                        {m.subject || '(No subject)'} · {formatTime(m.date)}
                      </p>
                    </div>
                    <div className="hidden items-center justify-center gap-2 sm:col-span-6 sm:flex">
                      <span className="truncate text-sm text-[#4b5563]">
                        {m.subject || '(No subject)'}
                      </span>
                      {m.hasOtp && (
                        <span className="shrink-0 rounded-full bg-[#00c497]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#008f6d]">
                          OTP
                        </span>
                      )}
                      {m.attachmentCount > 0 && (
                        <Paperclip className="h-3.5 w-3.5 shrink-0 text-[#9ca3af]" />
                      )}
                    </div>
                    <div className="col-span-2 flex items-center justify-end gap-2 text-xs text-[#8e94a0]">
                      <span className="hidden sm:inline">{formatTime(m.date)}</span>
                      <ChevronRight className="h-4 w-4 text-[#00c497]" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* QR Code Modal */}
      {qrOpen && inbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setQrOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-sm font-bold text-[#222429]">
                Scan QR Code
              </span>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#6b7280]">
              Scan with your phone to transfer this temporary email address.
            </p>
            <div className="mx-auto my-5 flex h-56 w-56 items-center justify-center rounded-xl border border-[#e7eaef] bg-white p-3">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrDataUrl} alt="Temporary email QR code" className="h-full w-full" />
              ) : (
                <span className="text-xs text-zinc-400">Generating...</span>
              )}
            </div>
            <div className="truncate rounded-full bg-[#f5f6f8] px-4 py-2 font-mono text-xs font-semibold text-[#222429]">
              {inbox.address}
            </div>
          </div>
        </div>
      )}

      {/* Change Address / Domain Modal */}
      {changeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setChangeOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-mono text-sm font-bold text-[#222429]">
                Change Temporary Email
              </h3>
              <button
                type="button"
                onClick={() => setChangeOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleChangeSubmit(e)} className="space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-xs font-semibold text-[#4b5563]">
                  Login (leave blank for random)
                </label>
                <input
                  type="text"
                  value={aliasInput}
                  onChange={(e) => setAliasInput(e.target.value)}
                  placeholder="e.g. mytestname"
                  className="w-full rounded-xl border border-[#dce0e8] px-3.5 py-2.5 font-mono text-sm text-[#222429] outline-none focus:border-[#00c497]"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs font-semibold text-[#4b5563]">
                  Domain
                </label>
                <select
                  value={changeDomain}
                  onChange={(e) => setChangeDomain(e.target.value)}
                  className="w-full rounded-xl border border-[#dce0e8] bg-white px-3.5 py-2.5 font-mono text-sm text-[#222429] outline-none focus:border-[#00c497]"
                >
                  {domains.map((d) => (
                    <option key={d} value={d}>
                      @{d}
                    </option>
                  ))}
                </select>
              </div>

              {changeError && (
                <p className="text-xs text-amber-700">
                  {changeError}{' '}
                  {changeError.includes('sign in') && (
                    <Link href="/login" className="font-semibold text-[#00a67f] underline">
                      Sign in →
                    </Link>
                  )}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setChangeOpen(false)}
                  className="rounded-full border border-[#dce0e8] px-4 py-2 font-mono text-xs font-semibold text-[#4b5563] hover:bg-[#f5f6f8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changeBusy}
                  className="rounded-full bg-[#00c497] px-5 py-2 font-mono text-xs font-bold text-white hover:bg-[#00b087] disabled:opacity-50"
                >
                  {changeBusy ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
