'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, Clock, Code2, LayoutDashboard, LogOut, ShieldCheck, Smartphone, User } from 'lucide-react';
import { useAuth } from './AuthProvider';

export function Navbar() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.push('/');
  }

  return (
    <header className="w-full bg-[#222429] text-white">
      <div className="mx-auto flex h-[78px] max-w-[1200px] items-center justify-between px-4 sm:px-6">
        {/* Left: Desktop dark pills (hidden on mobile just like reference) */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/blog"
            className="inline-flex h-[40px] items-center gap-2 rounded-full border border-[#32353d] bg-[#2a2d34] px-4 text-xs font-medium text-zinc-200 transition hover:border-[#454954] hover:bg-[#32353d] hover:text-white"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#00c497]" />
            <span>Blog</span>
          </Link>
          <Link
            href="/developers"
            className="inline-flex h-[40px] items-center gap-2 rounded-full border border-[#32353d] bg-[#2a2d34] px-4 text-xs font-medium text-zinc-200 transition hover:border-[#454954] hover:bg-[#32353d] hover:text-white"
          >
            <Code2 className="h-3.5 w-3.5 text-[#00c497]" />
            <span>API</span>
          </Link>
          {user ? (
            <Link
              href="/dashboard"
              className="inline-flex h-[40px] items-center gap-2 rounded-full border border-[#32353d] bg-[#2a2d34] px-4 text-xs font-medium text-zinc-200 transition hover:border-[#454954] hover:bg-[#32353d] hover:text-white"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-[#00c497]" />
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-[40px] items-center gap-2 rounded-full border border-[#32353d] bg-[#2a2d34] px-4 text-xs font-medium text-zinc-200 transition hover:border-[#454954] hover:bg-[#32353d] hover:text-white"
            >
              <User className="h-3.5 w-3.5 text-zinc-300" />
              <span>Log In</span>
            </Link>
          )}
        </div>

        {/* Center (desktop) / Left (mobile): Iconic tilted emerald envelope + two-tone wordmark */}
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="inline-flex h-8 w-9 -rotate-6 items-center justify-center rounded-md bg-[#00c497] shadow-sm transition-transform group-hover:rotate-0">
            <svg
              viewBox="0 0 24 18"
              fill="none"
              className="h-4.5 w-5.5 text-[#222429]"
              aria-hidden="true"
            >
              <path
                d="M2 2.5L12 10.5L22 2.5"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="text-[20px] font-black tracking-tight sm:text-[22px]">
            <span className="text-white">TEMPORA</span>
            <span className="text-[#00c497]">MAIL</span>
          </span>
        </Link>

        {/* Right: Virtual Number (GlobeVerify) pill on desktop + bright yellow primary pill */}
        <div className="flex items-center gap-2.5">
          <a
            href="https://globeverify.com"
            target="_blank"
            rel="noopener"
            className="hidden h-[40px] items-center gap-2 rounded-full bg-[#32353d] px-4 text-xs font-medium text-zinc-100 transition hover:bg-[#3d414b] md:inline-flex"
          >
            <span>Virtual Number</span>
            <Smartphone className="h-3.5 w-3.5 text-[#00c497]" />
          </a>

          {loading ? (
            <div className="h-[40px] w-[104px] animate-pulse rounded-full bg-[#32353d]" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/settings"
                className="inline-flex h-[40px] items-center gap-1.5 rounded-full bg-[#ffea00] px-4 font-mono text-xs font-bold text-[#18191d] transition hover:bg-[#f5e000]"
              >
                <span className="max-w-[90px] truncate">{user.email.split('@')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                title="Log out"
                className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#32353d] text-zinc-300 transition hover:bg-red-500/20 hover:text-red-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/signup"
              className="inline-flex h-[40px] items-center justify-center rounded-full bg-[#ffea00] px-5 font-mono text-xs font-bold text-[#18191d] transition hover:bg-[#f5e000]"
            >
              Free Account
            </Link>
          )}
        </div>
      </div>
      {/* Secondary SEO Navigation Bar (crawled on every page on desktop & mobile) */}
      <nav
        aria-label="Primary navigation"
        className="border-t border-[#2d3038] bg-[#1c1e22]/90"
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-start gap-1.5 overflow-x-auto px-4 py-2 sm:justify-center sm:gap-2 sm:px-6">
          <Link
            href="/10-minute-mail"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium text-zinc-300 transition hover:bg-[#2a2d34] hover:text-[#00c497]"
          >
            <Clock className="h-3 w-3 text-[#00c497]" />
            10 Minute Mail
          </Link>
          <Link
            href="/temp-mail-for-otp"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium text-zinc-300 transition hover:bg-[#2a2d34] hover:text-[#00c497]"
          >
            <ShieldCheck className="h-3 w-3 text-[#00c497]" />
            Temp Mail for OTP
          </Link>
          <Link
            href="/disposable-email-api"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium text-zinc-300 transition hover:bg-[#2a2d34] hover:text-[#00c497]"
          >
            <Code2 className="h-3 w-3 text-[#00c497]" />
            Disposable Email API
          </Link>
          <Link
            href="/blog"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium text-zinc-300 transition hover:bg-[#2a2d34] hover:text-[#00c497]"
          >
            <BookOpen className="h-3 w-3 text-[#00c497]" />
            Privacy Blog
          </Link>
          <Link
            href="/developers"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium text-zinc-300 transition hover:bg-[#2a2d34] hover:text-[#00c497]"
          >
            API Docs
          </Link>
        </div>
      </nav>
    </header>
  );
}
