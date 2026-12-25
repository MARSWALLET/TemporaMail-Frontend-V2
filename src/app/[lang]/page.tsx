import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LiveInbox } from '@/components/LiveInbox';
import { getLocaleConfig, LOCALES } from '@/lib/locales';
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildOrganizationNode,
  buildPageMetadata,
  buildSoftwareAppNode,
  canonicalUrl,
} from '@/lib/seo';

interface PageProps {
  readonly params: Promise<{ lang: string }>;
}

export function generateStaticParams() {
  return LOCALES.map((l) => ({ lang: l.code }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const locale = getLocaleConfig(lang);
  if (!locale) return { title: 'Not Found' };

  const base = buildPageMetadata({
    title: locale.title,
    description: locale.description,
    path: `/${locale.code}`,
  });

  return {
    ...base,
    alternates: {
      canonical: canonicalUrl(`/${locale.code}`),
      languages: {
        en: canonicalUrl('/'),
        es: canonicalUrl('/es'),
        fr: canonicalUrl('/fr'),
        pt: canonicalUrl('/pt'),
        id: canonicalUrl('/id'),
        'x-default': canonicalUrl('/'),
      },
    },
  };
}

export default async function LocalizedHomePage({ params }: PageProps) {
  const { lang } = await params;
  const locale = getLocaleConfig(lang);
  if (!locale) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildSoftwareAppNode(),
      buildBreadcrumbNode([
        { name: 'TemporaMail', path: '/' },
        { name: locale.label, path: `/${locale.code}` },
      ]),
      buildFaqNode(locale.faqs),
    ],
  };

  return (
    <div className="bg-[#f5f6f8] pb-16" lang={locale.code}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <LiveInbox />

      <section className="mx-auto mt-14 max-w-[820px] px-4 sm:px-6">
        <div className="rounded-xl border border-[#e7eaef] bg-white p-7 shadow-xs sm:p-9">
          <h2 className="font-mono text-2xl font-bold tracking-tight text-[#222429]">
            {locale.heading}
          </h2>
          <p className="mt-4 text-sm leading-7 text-[#4b5563]">{locale.intro}</p>

          <div className="mt-8 border-t border-[#edf0f4] pt-7">
            <h2 className="font-mono text-lg font-bold text-[#222429]">{locale.faqHeading}</h2>
            <div className="mt-4 space-y-4">
              {locale.faqs.map((faq) => (
                <div key={faq.question} className="rounded-xl bg-[#f8f9fb] p-4">
                  <h3 className="font-mono text-sm font-bold text-[#222429]">{faq.question}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4b5563]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-[#edf0f4] pt-6 font-mono text-xs">
            <Link
              href="/"
              className="rounded-full bg-[#f5f6f8] px-3 py-1 font-semibold text-[#222429] hover:bg-[#00c497]/15"
            >
              English
            </Link>
            {LOCALES.map((l) => (
              <Link
                key={l.code}
                href={`/${l.code}`}
                className={`rounded-full px-3 py-1 font-semibold ${
                  l.code === locale.code
                    ? 'bg-[#222429] text-[#00c497]'
                    : 'bg-[#f5f6f8] text-[#222429] hover:bg-[#00c497]/15'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
