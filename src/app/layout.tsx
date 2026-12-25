import type { Metadata } from 'next';
import Link from 'next/link';
import { Inter, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';
import { siteConfig } from '@/lib/seo';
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
  metadataBase: new URL(siteConfig.baseUrl),
  title: {
    default: 'TemporaMail: Free Temporary & Disposable Email Address',
    template: '%s | TemporaMail',
  },
  description:
    'Get a free temporary disposable email address with real-time SSE delivery, 1-click OTP extraction, zero tracking pixels, and a free developer API.',
  keywords: [...siteConfig.defaultKeywords],
  alternates: {
    canonical: `${siteConfig.baseUrl}/`,
    languages: {
      en: `${siteConfig.baseUrl}/`,
      es: `${siteConfig.baseUrl}/es`,
      fr: `${siteConfig.baseUrl}/fr`,
      pt: `${siteConfig.baseUrl}/pt`,
      id: `${siteConfig.baseUrl}/id`,
      'x-default': `${siteConfig.baseUrl}/`,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32 48x48' },
      { url: '/icons/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    siteName: siteConfig.brandName,
    url: `${siteConfig.baseUrl}/`,
    title: 'TemporaMail: Free Temporary & Disposable Email Address',
    description:
      'Instant temporary email with real-time SSE delivery, 1-click OTP extraction, tracker blocking, and developer API.',
    images: [
      {
        url: `${siteConfig.baseUrl}${siteConfig.defaultOgImage}`,
        width: 1200,
        height: 630,
        alt: 'TemporaMail temporary email preview',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TemporaMail: Free Temporary & Disposable Email Address',
    description:
      'Instant temporary email with real-time SSE delivery, 1-click OTP extraction, tracker blocking, and developer API.',
    images: [`${siteConfig.baseUrl}${siteConfig.defaultOgImage}`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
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
                  <Link href="/10-minute-mail" className="transition hover:text-[#00c497]">
                    10 MINUTE MAIL
                  </Link>
                  <Link href="/temp-mail-for-otp" className="transition hover:text-[#00c497]">
                    OTP MAIL
                  </Link>
                  <Link href="/disposable-email-api" className="transition hover:text-[#00c497]">
                    EMAIL API
                  </Link>
                  <Link href="/blog" className="transition hover:text-[#00c497]">
                    BLOG
                  </Link>
                  <Link href="/developers" className="transition hover:text-[#00c497]">
                    DEVELOPERS
                  </Link>
                  <a
                    href="https://globeverify.com"
                    target="_blank"
                    rel="noopener"
                    className="transition hover:text-[#00c497]"
                  >
                    VIRTUAL NUMBER
                  </a>
                </nav>

                {/* Use-Case & Language SEO Links (zero orphaned pages) */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] text-zinc-400">
                  <Link href="/temp-mail-for/free-trials" className="hover:text-[#00c497]">
                    Free Trials
                  </Link>
                  <Link href="/temp-mail-for/discord" className="hover:text-[#00c497]">
                    Discord
                  </Link>
                  <Link href="/temp-mail-for/canva" className="hover:text-[#00c497]">
                    Canva
                  </Link>
                  <Link href="/temp-mail-for/figma" className="hover:text-[#00c497]">
                    Figma
                  </Link>
                  <Link href="/temp-mail-for/chatgpt" className="hover:text-[#00c497]">
                    AI Tools
                  </Link>
                  <Link href="/temp-mail-for/playwright" className="hover:text-[#00c497]">
                    Playwright
                  </Link>
                  <span className="text-zinc-600">|</span>
                  <Link href="/es" className="hover:text-[#00c497]">
                    ES
                  </Link>
                  <Link href="/fr" className="hover:text-[#00c497]">
                    FR
                  </Link>
                  <Link href="/pt" className="hover:text-[#00c497]">
                    PT
                  </Link>
                  <Link href="/id" className="hover:text-[#00c497]">
                    ID
                  </Link>
                </div>

                <div className="my-7 h-px w-full bg-[#32353d]" />

                <div className="flex flex-col items-center justify-between gap-4 text-xs text-zinc-400 sm:flex-row">
                  <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[11px]">
                    <a
                      href="https://globeverify.com"
                      target="_blank"
                      rel="noopener"
                      className="text-zinc-300 transition hover:text-[#00c497]"
                    >
                      Sister Service: GlobeVerify SMS Numbers
                    </a>
                    <span className="text-zinc-600">|</span>
                    <a href="/sitemap.xml" className="transition hover:text-zinc-200">
                      Sitemap
                    </a>
                    <span className="text-zinc-600">|</span>
                    <a href="/llms.txt" className="transition hover:text-zinc-200">
                      llms.txt
                    </a>
                    <span className="text-zinc-600">|</span>
                    <a href="/openapi.json" className="transition hover:text-zinc-200">
                      OpenAPI
                    </a>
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
