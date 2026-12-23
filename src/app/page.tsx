import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { LiveInbox } from '@/components/LiveInbox';
import { fetchPublishedPosts } from '@/lib/blog';
import {
  buildFaqNode,
  buildOrganizationNode,
  buildSoftwareAppNode,
  buildWebSiteNode,
  type FaqItem,
} from '@/lib/seo';

export const revalidate = 60;

const HOME_FAQS: readonly FaqItem[] = [
  {
    question: 'What is a disposable temporary email address?',
    answer:
      'A disposable temporary email is a free, short-lived, receive-only inbox created without signup. It protects your primary email from spam, tracking pixels, and data breaches and deletes itself automatically when the timer expires.',
  },
  {
    question: 'How fast do OTP verification codes arrive on TemporaMail?',
    answer:
      'TemporaMail uses zero-greylisting SMTP with live Server-Sent Events (SSE), delivering verification emails in under a second and automatically extracting OTP codes for 1-click copy.',
  },
  {
    question: 'Does TemporaMail offer a developer API for automated testing?',
    answer:
      'Yes. Free accounts include scoped REST and SSE API keys with 500 daily requests for Playwright, Cypress, Python, Node.js, and cURL workflows.',
  },
  {
    question: 'What if a website also asks for SMS phone number verification?',
    answer:
      'TemporaMail handles temporary email addresses. When a signup flow also requires phone SMS verification, you can pair it with our sister service GlobeVerify at globeverify.com for private virtual phone numbers worldwide.',
  },
];

const HOME_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    buildOrganizationNode(),
    buildWebSiteNode(),
    buildSoftwareAppNode(),
    buildFaqNode(HOME_FAQS),
  ],
};

export default async function HomePage() {
  const recentPosts = (await fetchPublishedPosts()).slice(0, 4);

  return (
    <div className="bg-[#f5f6f8] pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />

      {/* Seamless Hero + White Action Strip + Inbox Card */}
      <LiveInbox />

      {/* Centered Intro Section */}
      <section className="mx-auto mt-14 max-w-[780px] px-4 text-center sm:px-6">
        <h2 className="font-mono text-2xl font-bold tracking-tight text-[#222429] sm:text-[26px]">
          What is Disposable Temporary E-mail?
        </h2>
        <p className="mt-4 text-sm leading-7 text-[#666d7a]">
          <strong className="font-semibold text-[#222429]">Disposable email</strong> is a free
          email service that allows you to receive email at a temporary address that self-destructs
          after a certain time elapses. It is also known by names like{' '}
          <Link href="/10-minute-mail" className="font-semibold text-[#009c77] hover:underline">
            10 minute mail
          </Link>
          ,{' '}
          <Link href="/temp-mail-for-otp" className="font-semibold text-[#009c77] hover:underline">
            temp mail for OTP
          </Link>
          , throwaway email, or burner mail. TemporaMail keeps your real inbox clean, private, and
          completely spam-free.
        </p>
        <div className="mx-auto mt-12 h-px w-full bg-[#e3e7ee]" />
      </section>

      {/* Sister Service Card: GlobeVerify SMS Verification */}
      <section className="mx-auto mt-10 max-w-[820px] px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 rounded-xl bg-[#222429] p-6 text-white shadow-sm sm:flex-row sm:items-center sm:p-7">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#00c497] uppercase">
              <Smartphone className="h-3.5 w-3.5" />
              Sister Service · Virtual Phone Numbers
            </div>
            <h3 className="font-mono text-lg font-bold text-white">
              Need a real phone number for SMS OTP too?
            </h3>
            <p className="max-w-xl text-xs leading-relaxed text-[#9aa0ac]">
              Use <strong className="text-white">GlobeVerify</strong> when a website requires phone
              verification alongside email for fast, private virtual numbers worldwide.
            </p>
          </div>
          <a
            href="https://globeverify.com"
            target="_blank"
            rel="noopener"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#ffea00] px-5 py-2.5 font-mono text-xs font-bold text-[#18191d] transition hover:bg-[#f5e000]"
          >
            GlobeVerify.com
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      {/* 2-Column Feature Cards */}
      <section className="mx-auto mt-12 max-w-[820px] px-4 sm:px-6">
        <h2 className="mb-6 text-center font-mono text-xl font-bold text-[#222429]">
          Why Choose TemporaMail
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          {[
            {
              icon: Zap,
              title: 'Instant Real-Time SSE Delivery',
              body: 'Emails push straight into your inbox in milliseconds with zero greylisting and no manual page refresh.',
              href: '/10-minute-mail',
            },
            {
              icon: Sparkles,
              title: 'Automatic OTP & Link Extraction',
              body: 'Verification codes and confirm buttons are automatically detected and surfaced for one-click copy.',
              href: '/temp-mail-for-otp',
            },
            {
              icon: Lock,
              title: 'Tracker & Script Sanitization',
              body: 'Every HTML email is stripped of remote spy pixels, scripts, and dangerous attachments before display.',
              href: '/blog',
            },
            {
              icon: Code2,
              title: 'Developer API & Custom Domains',
              body: 'Automate signups and E2E tests with scoped API keys, or sign up free for custom aliases and 24h retention.',
              href: '/disposable-email-api',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-start justify-between gap-4 rounded-xl border border-[#e7eaef] bg-white p-5 shadow-[0_4px_16px_-10px_rgba(17,24,39,0.08)] transition hover:-translate-y-0.5 hover:border-[#00c497]"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="font-mono text-sm font-bold text-[#222429] group-hover:text-[#00a67f]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#6b7280]">{item.body}</p>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5f6f8] text-[#00c497]">
                  <Icon className="h-5 w-5" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/developers"
            className="inline-flex items-center gap-2 rounded-full bg-[#222429] px-6 py-2.5 font-mono text-xs font-bold text-white transition hover:bg-[#32353d]"
          >
            <ShieldCheck className="h-4 w-4 text-[#00c497]" />
            Explore Developer API Docs
          </Link>
        </div>
      </section>

      {/* Popular Articles (automatically populated from Admin Blog Posts) */}
      {recentPosts.length > 0 && (
        <section className="mx-auto mt-14 max-w-[820px] px-4 sm:px-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-mono text-xl font-bold text-[#222429]">Popular Articles</h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#00a67f] hover:underline"
            >
              All articles
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {recentPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex items-start justify-between gap-4 rounded-xl border border-[#e7eaef] bg-white p-5 shadow-[0_4px_16px_-10px_rgba(17,24,39,0.08)] transition hover:-translate-y-0.5 hover:border-[#00c497]"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="font-mono text-sm font-bold text-[#222429] transition group-hover:text-[#00a67f]">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#6b7280]">
                      {post.excerpt}
                    </p>
                  )}
                </div>
                {post.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="h-16 w-20 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5f6f8] text-[#00c497]">
                    <BookOpen className="h-5 w-5" />
                  </div>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Visible FAQ Section matching FAQPage JSON-LD 100% */}
      <section className="mx-auto mt-14 max-w-[820px] px-4 sm:px-6">
        <div className="rounded-xl border border-[#e7eaef] bg-white p-7 shadow-xs">
          <h2 className="font-mono text-xl font-bold text-[#222429]">Frequently Asked Questions</h2>
          <div className="mt-5 space-y-4">
            {HOME_FAQS.map((faq) => (
              <div key={faq.question} className="rounded-xl bg-[#f8f9fb] p-4">
                <h3 className="font-mono text-sm font-bold text-[#222429]">{faq.question}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4b5563]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
