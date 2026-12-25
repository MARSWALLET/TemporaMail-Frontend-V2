import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { LiveInbox } from '@/components/LiveInbox';
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildOrganizationNode,
  buildPageMetadata,
  buildSoftwareAppNode,
} from '@/lib/seo';
import { getUseCaseBySlug, USE_CASES } from '@/lib/useCases';

interface PageProps {
  readonly params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return USE_CASES.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getUseCaseBySlug(slug);
  if (!entry) return { title: 'Not Found' };
  return buildPageMetadata({
    title: entry.title,
    description: entry.description,
    path: `/temp-mail-for/${entry.slug}`,
    keywords: [
      `temp mail for ${entry.name.toLowerCase()}`,
      `temporary email for ${entry.name.toLowerCase()}`,
      'disposable email',
      'otp temp mail',
    ],
  });
}

export default async function UseCasePage({ params }: PageProps) {
  const { slug } = await params;
  const entry = getUseCaseBySlug(slug);
  if (!entry) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildSoftwareAppNode(),
      buildBreadcrumbNode([
        { name: 'Home', path: '/' },
        { name: `Temp Mail for ${entry.name}`, path: `/temp-mail-for/${entry.slug}` },
      ]),
      buildFaqNode(entry.faqs),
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
            {entry.heading}
          </h2>
          <p className="mt-4 text-sm leading-7 text-[#4b5563]">{entry.intro}</p>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {entry.benefits.map((b) => (
              <li
                key={b}
                className="flex items-start gap-2.5 rounded-xl bg-[#f8f9fb] p-3.5 text-xs leading-relaxed text-[#374151]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00c497]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 border-t border-[#edf0f4] pt-7">
            <h2 className="font-mono text-lg font-bold text-[#222429]">
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-4">
              {entry.faqs.map((faq) => (
                <div key={faq.question} className="rounded-xl bg-[#f8f9fb] p-4">
                  <h3 className="font-mono text-sm font-bold text-[#222429]">{faq.question}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4b5563]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-[#edf0f4] pt-6 font-mono text-xs">
            <span className="text-[#8e94a0]">More use cases:</span>
            {USE_CASES.filter((u) => u.slug !== entry.slug).map((other) => (
              <Link
                key={other.slug}
                href={`/temp-mail-for/${other.slug}`}
                className="rounded-full bg-[#f5f6f8] px-3 py-1 font-semibold text-[#222429] hover:bg-[#00c497]/15 hover:text-[#008f6d]"
              >
                {other.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
