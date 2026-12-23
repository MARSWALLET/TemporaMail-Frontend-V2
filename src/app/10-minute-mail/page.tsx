import Link from 'next/link';
import { Clock, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { LiveInbox } from '@/components/LiveInbox';
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildOrganizationNode,
  buildPageMetadata,
  buildSoftwareAppNode,
  type FaqItem,
} from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: '10 Minute Mail: Free Instant Disposable Email',
  description:
    'Generate a free 10 minute mail address with live SSE delivery, 1-click OTP extraction, and +10 min timer extensions. Protect your inbox from spam now.',
  path: '/10-minute-mail',
  keywords: [
    '10 minute mail',
    '10minutemail',
    '10 minute temporary email',
    'instant throwaway email',
    'free burner inbox',
  ],
});

const FAQS: readonly FaqItem[] = [
  {
    question: 'How long does a 10 minute mail inbox stay active?',
    answer:
      'Every anonymous inbox starts with a live countdown timer and can be extended by 10 minutes at a time up to 60 minutes with one click. Need a full day? Sign up for a free account to keep saved addresses for 24 hours.',
  },
  {
    question: 'What happens to my emails when the 10 minute timer expires?',
    answer:
      'When the timer reaches zero, the disposable mailbox, all received messages, and any attachments are automatically deleted and cannot be recovered.',
  },
  {
    question: 'Can I receive verification codes on 10 minute mail?',
    answer:
      'Yes. TemporaMail runs zero-greylisting SMTP with real-time Server-Sent Events, so 6-digit OTP codes and confirmation links appear in under a second.',
  },
];

export default function TenMinuteMailPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildSoftwareAppNode(),
      buildBreadcrumbNode([
        { name: 'Home', path: '/' },
        { name: '10 Minute Mail', path: '/10-minute-mail' },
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
            Fast 10 Minute Mail Without Spam or Signups
          </h2>
          <p className="mt-4 text-sm leading-7 text-[#4b5563]">
            When a website gates a download, public Wi-Fi portal, or trial behind an email form,
            handing over your primary inbox invites months of unwanted newsletters. TemporaMail
            creates a fresh 10 minute mail address immediately so you can grab your confirmation
            message and leave zero trace behind.
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#f8f9fb] p-4">
              <Clock className="h-5 w-5 text-[#00c497]" />
              <h3 className="mt-2.5 font-mono text-sm font-bold text-[#222429]">
                Extendable Timer
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6b7280]">
                Add 10 minutes whenever you need more time, or switch to 24-hour saved inboxes with
                a free account.
              </p>
            </div>
            <div className="rounded-xl bg-[#f8f9fb] p-4">
              <Zap className="h-5 w-5 text-[#00c497]" />
              <h3 className="mt-2.5 font-mono text-sm font-bold text-[#222429]">
                Instant Push Delivery
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6b7280]">
                Messages stream live into your browser tab without manual refreshing or greylisting
                delays.
              </p>
            </div>
            <div className="rounded-xl bg-[#f8f9fb] p-4">
              <ShieldCheck className="h-5 w-5 text-[#00c497]" />
              <h3 className="mt-2.5 font-mono text-sm font-bold text-[#222429]">
                Trackers Stripped
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6b7280]">
                Hidden 1x1 tracking pixels and scripts are removed automatically before you read any
                message.
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-[#edf0f4] pt-7">
            <h2 className="font-mono text-lg font-bold text-[#222429]">
              10 Minute Mail Frequently Asked Questions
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
            <Link href="/temp-mail-for-otp" className="font-bold text-[#009c77] hover:underline">
              Temp Mail for OTP Codes →
            </Link>
            <span className="text-[#c5cad3]">|</span>
            <Link href="/disposable-email-api" className="font-bold text-[#009c77] hover:underline">
              Disposable Email API →
            </Link>
            <span className="text-[#c5cad3]">|</span>
            <Link href="/blog" className="font-bold text-[#009c77] hover:underline">
              Read Privacy Guides →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
