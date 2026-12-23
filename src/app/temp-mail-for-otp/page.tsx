import Link from 'next/link';
import { ArrowUpRight, Link2, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import { LiveInbox } from '@/components/LiveInbox';
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildOrganizationNode,
  buildPageMetadata,
  buildSoftwareAppNode,
  siteConfig,
  type FaqItem,
} from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Temp Mail for OTP & Instant Verification Codes',
  description:
    'Receive 6-digit email OTP codes and confirmation links in under a second with zero greylisting and 1-click copy. Pair with GlobeVerify for SMS OTP.',
  path: '/temp-mail-for-otp',
  keywords: [
    'temp mail for otp',
    'temporary email for verification',
    'receive otp without real email',
    'instant otp email',
    'verification code temp mail',
  ],
});

const FAQS: readonly FaqItem[] = [
  {
    question: 'How does TemporaMail extract OTP verification codes?',
    answer:
      'As soon as a verification email arrives over SMTP, TemporaMail parses the subject and body, detects the 4 to 8 digit OTP code and primary confirmation button, and surfaces both at the top of the message for one-click copy.',
  },
  {
    question: 'Why do verification emails arrive faster on TemporaMail?',
    answer:
      'TemporaMail never uses greylisting and streams incoming messages over live Server-Sent Events (SSE), so time-sensitive login and signup codes appear before they expire.',
  },
  {
    question: 'What if a website asks for phone SMS OTP verification too?',
    answer:
      'TemporaMail handles temporary email verification. When a platform also requires a phone number for SMS OTP, you can use our sister service GlobeVerify at globeverify.com for private virtual phone numbers worldwide.',
  },
];

export default function TempMailForOtpPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildSoftwareAppNode(),
      buildBreadcrumbNode([
        { name: 'Home', path: '/' },
        { name: 'Temp Mail for OTP', path: '/temp-mail-for-otp' },
      ]),
      buildFaqNode(FAQS),
    ],
  };

  return (
    <div className="bg-[#f5f6f8] pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <LiveInbox />

      <section className="mx-auto mt-14 max-w-[820px] px-4 sm:px-6">
        <div className="rounded-xl border border-[#e7eaef] bg-white p-7 shadow-xs sm:p-9">
          <h2 className="font-mono text-2xl font-bold tracking-tight text-[#222429]">
            Built for Fast Email OTP and Account Verification
          </h2>
          <p className="mt-4 text-sm leading-7 text-[#4b5563]">
            One-time passwords often expire in 60 seconds. TemporaMail is engineered for instant
            verification delivery: zero greylisting, sub-second SSE push, browser tab title alerts,
            and automatic extraction of both numeric OTP codes and verification links.
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#f8f9fb] p-4">
              <Sparkles className="h-5 w-5 text-[#00c497]" />
              <h3 className="mt-2.5 font-mono text-sm font-bold text-[#222429]">
                1-Click OTP Copy
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6b7280]">
                Verification codes are highlighted in a dedicated action bar so you never have to
                hunt through HTML markup.
              </p>
            </div>
            <div className="rounded-xl bg-[#f8f9fb] p-4">
              <Link2 className="h-5 w-5 text-[#00c497]" />
              <h3 className="mt-2.5 font-mono text-sm font-bold text-[#222429]">
                Verify Link Preview
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6b7280]">
                Primary confirmation buttons are extracted with their destination domain shown
                clearly before you click.
              </p>
            </div>
            <div className="rounded-xl bg-[#f8f9fb] p-4">
              <ShieldCheck className="h-5 w-5 text-[#00c497]" />
              <h3 className="mt-2.5 font-mono text-sm font-bold text-[#222429]">
                Phone QR Transfer
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6b7280]">
                Need to sign up inside a mobile app? Scan the QR code on desktop to copy your
                address onto your phone instantly.
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-col items-start justify-between gap-4 rounded-xl bg-[#222429] p-5 text-white sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#00c497] uppercase">
                <Smartphone className="h-3.5 w-3.5" />
                Sister Service for SMS OTP
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#9aa0ac]">
                Need a virtual phone number for SMS verification too? Use{' '}
                <strong className="text-white">{siteConfig.sisterBrand.name}</strong> alongside
                TemporaMail.
              </p>
            </div>
            <a
              href={siteConfig.sisterBrand.url}
              target="_blank"
              rel="noopener"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#ffea00] px-4 py-2 font-mono text-xs font-bold text-[#18191d] hover:bg-[#f5e000]"
            >
              Visit GlobeVerify
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-8 border-t border-[#edf0f4] pt-7">
            <h2 className="font-mono text-lg font-bold text-[#222429]">
              OTP Temp Mail Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-4">
              {FAQS.map((faq) => (
                <div key={faq.question} className="rounded-xl bg-[#f8f9fb] p-4">
                  <h3 className="font-mono text-sm font-bold text-[#222429]">{faq.question}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4b5563]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#edf0f4] pt-6 font-mono text-xs">
            <Link href="/10-minute-mail" className="font-bold text-[#009c77] hover:underline">
              10 Minute Mail →
            </Link>
            <span className="text-[#c5cad3]">|</span>
            <Link href="/disposable-email-api" className="font-bold text-[#009c77] hover:underline">
              Automate OTPs via API →
            </Link>
            <span className="text-[#c5cad3]">|</span>
            <Link href="/blog" className="font-bold text-[#009c77] hover:underline">
              Privacy Blog →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
