import type { Metadata } from 'next';
import Link from 'next/link';
import { Inter, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono-code',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TemporaMail — Disposable Temporary Email',
  description:
    'Forget about spam, advertising mailings, and tracking. TemporaMail provides instant, secure, anonymous, free temporary email addresses.',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#f5f6f8] font-sans text-[#222429] antialiased">
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="bg-[#222429] text-zinc-400">
              <div className="mx-auto max-w-[1140px] px-4 py-10 sm:px-6">
                {/* Top uppercase monospace nav links */}
                <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 font-mono text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                  <Link href="/" className="transition hover:text-[#00c497]">
                    TEMP MAIL
                  </Link>
                  <Link href="/blog" className="transition hover:text-[#00c497]">
                    BLOG
                  </Link>
                  <Link href="/developers" className="transition hover:text-[#00c497]">
                    API
                  </Link>
                  <Link href="/dashboard" className="transition hover:text-[#00c497]">
                    DASHBOARD
                  </Link>
                  <Link href="/dashboard/api-keys" className="transition hover:text-[#00c497]">
                    API KEYS
                  </Link>
                  <Link href="/settings" className="transition hover:text-[#00c497]">
                    2FA &amp; SETTINGS
                  </Link>
                  <a
                    href="https://globeverify.com"
                    target="_blank"
                    rel="noopener"
                    className="transition hover:text-[#00c497]"
                  >
                    VIRTUAL NUMBER
                  </a>
                  <Link href="/login" className="transition hover:text-[#00c497]">
                    LOGIN
                  </Link>
                  <Link href="/signup" className="transition hover:text-[#00c497]">
                    SIGN UP
                  </Link>
                </nav>

                <div className="my-7 h-px w-full bg-[#32353d]" />

                <div className="flex flex-col items-center justify-between gap-4 text-xs text-zinc-400 sm:flex-row">
                  <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[11px]">
                    <a
                      href="https://globeverify.com"
                      target="_blank"
                      rel="noopener"
                      className="text-zinc-300 transition hover:text-[#00c497]"
                    >
                      Temp Number (GlobeVerify)
                    </a>
                    <span className="text-zinc-600">|</span>
                    <Link href="/developers" className="transition hover:text-zinc-200">
                      Disposable Mail API
                    </Link>
                    <span className="text-zinc-600">|</span>
                    <span>Receive-Only · Zero Spam</span>
                  </div>

                  <p className="font-mono text-[11px] text-zinc-500">
                    © {new Date().getFullYear()} TemporaMail · temporamail.site
                  </p>
                </div>
              </div>
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
