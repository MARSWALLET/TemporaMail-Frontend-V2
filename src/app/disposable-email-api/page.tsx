import Link from 'next/link';
import { Code2, FileJson, KeyRound, Terminal, Zap } from 'lucide-react';
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildOrganizationNode,
  buildPageMetadata,
  buildSoftwareAppNode,
  type FaqItem,
} from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Disposable Email API for Playwright, Cypress & QA',
  description:
    'Automate email and OTP verification tests with the free TemporaMail REST and SSE API. Allocate fresh inboxes, read JSON OTPs, and skip CAPTCHA.',
  path: '/disposable-email-api',
  keywords: [
    'disposable email api',
    'temp mail api',
    'playwright email testing',
    'cypress otp testing',
    'automated email verification api',
  ],
});

const FAQS: readonly FaqItem[] = [
  {
    question: 'Is the TemporaMail disposable email API free for developers?',
    answer:
      'Yes. Free accounts include scoped API keys (tm_live_) with up to 500 daily requests, full access to inbox creation, message reading, extracted OTP fields, and live SSE streaming.',
  },
  {
    question: 'Do API key requests require solving a CAPTCHA?',
    answer:
      'No. Requests authenticated with a valid Bearer API key skip browser CAPTCHA verification so Playwright, Cypress, Python, and CI/CD pipelines run unattended.',
  },
  {
    question: 'Is an OpenAPI specification available for AI agents and SDK generators?',
    answer:
      'Yes. You can fetch the machine-readable OpenAPI 3.1 spec at /openapi.json and the Markdown API reference at /docs.md.',
  },
];

export default function DisposableEmailApiPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildSoftwareAppNode(),
      buildBreadcrumbNode([
        { name: 'Home', path: '/' },
        { name: 'Disposable Email API', path: '/disposable-email-api' },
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

      <section className="w-full bg-[#222429] px-4 pt-9 pb-12 text-white sm:px-6">
        <div className="mx-auto max-w-[900px]">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#32343a] px-3.5 py-1 font-mono text-xs font-semibold text-[#00c497]">
            <Code2 className="h-3.5 w-3.5" />
            REST &amp; SSE Developer API
          </div>
          <h1 className="mt-4 font-mono text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Disposable Email API for Automated OTP Testing
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#9aa0ac]">
            Stop hardcoding shared Gmail accounts in your end-to-end test suite. Provision isolated
            temporary inboxes per CI worker, receive structured JSON with pre-extracted OTP codes
            and verification links, and clean up automatically.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/developers"
              className="inline-flex items-center gap-2 rounded-full bg-[#00c497] px-5 py-2.5 font-mono text-xs font-bold text-[#18191d] hover:bg-[#00b087]"
            >
              <Terminal className="h-4 w-4" />
              View Code Recipes
            </Link>
            <Link
              href="/dashboard/api-keys"
              className="inline-flex items-center gap-2 rounded-full bg-[#ffea00] px-5 py-2.5 font-mono text-xs font-bold text-[#18191d] hover:bg-[#f5e000]"
            >
              <KeyRound className="h-4 w-4" />
              Generate Free API Key
            </Link>
            <a
              href="/openapi.json"
              className="inline-flex items-center gap-2 rounded-full bg-[#32343a] px-5 py-2.5 font-mono text-xs font-semibold text-zinc-200 hover:bg-[#3f424a]"
            >
              <FileJson className="h-4 w-4 text-[#00c497]" />
              OpenAPI Spec
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[900px] space-y-6 px-4 pt-10 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              icon: Zap,
              title: 'Zero Flaky Polling',
              body: 'Subscribe over Server-Sent Events (SSE) or poll cleanly with sub-second SMTP delivery.',
            },
            {
              icon: Code2,
              title: 'Structured JSON OTPs',
              body: 'Every message response includes sanitized HTML, plain text, otp, links, and attachments.',
            },
            {
              icon: KeyRound,
              title: 'Scoped Security',
              body: 'Limit keys to inbox:create, inbox:read, inbox:delete, or messages:read and revoke anytime.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-xl border border-[#e7eaef] bg-white p-6 shadow-xs"
              >
                <Icon className="h-5 w-5 text-[#00c497]" />
                <h2 className="mt-3 font-mono text-sm font-bold text-[#222429]">{card.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6b7280]">{card.body}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-[#e7eaef] bg-white p-7 shadow-xs">
          <h2 className="font-mono text-lg font-bold text-[#222429]">
            Disposable Email API Frequently Asked Questions
          </h2>
          <div className="mt-4 space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.question} className="rounded-xl bg-[#f8f9fb] p-4">
                <h3 className="font-mono text-sm font-bold text-[#222429]">{faq.question}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4b5563]">{faq.answer}</p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#edf0f4] pt-5 font-mono text-xs">
            <Link href="/" className="font-bold text-[#009c77] hover:underline">
              Live Web Inbox →
            </Link>
            <span className="text-[#c5cad3]">|</span>
            <Link href="/developers" className="font-bold text-[#009c77] hover:underline">
              Playwright &amp; Python Snippets →
            </Link>
            <span className="text-[#c5cad3]">|</span>
            <a href="/docs.md" className="font-bold text-[#009c77] hover:underline">
              Markdown Docs (/docs.md) →
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
