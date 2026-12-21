import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight, Calendar, Mail, Smartphone, Tag, User } from 'lucide-react';
import { fetchPublishedPost, SITE_URL } from '@/lib/blog';

export const dynamic = 'force-dynamic';

interface PageProps {
  readonly params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPublishedPost(slug);
  if (!post) {
    return { title: 'Article Not Found' };
  }
  const description = post.excerpt || post.content.slice(0, 155);
  return {
    title: post.title,
    description,
    keywords: [...post.tags, 'temporary email', 'disposable email', 'TemporaMail'],
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description,
      url: `${SITE_URL}/blog/${post.slug}`,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      tags: [...post.tags],
      ...(post.coverImage ? { images: [post.coverImage] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
    },
  };
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function renderInlineLinks(text: string): ReactNode[] {
  const regex = /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(text);
  let key = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const label = match[1] ?? '';
    const href = match[2] ?? '#';
    const isExternal = href.startsWith('http');
    parts.push(
      isExternal ? (
        <a
          key={`link-${key++}`}
          href={href}
          target="_blank"
          rel="noopener"
          className="font-semibold text-[#009c77] underline decoration-[#00c497]/50 underline-offset-2 hover:text-[#007a5e]"
        >
          {label}
        </a>
      ) : (
        <Link
          key={`link-${key++}`}
          href={href}
          className="font-semibold text-[#009c77] underline decoration-[#00c497]/50 underline-offset-2 hover:text-[#007a5e]"
        >
          {label}
        </Link>
      ),
    );
    lastIndex = match.index + match[0].length;
    match = regex.exec(text);
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function renderContentBlocks(content: string) {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    if (trimmed.startsWith('### ')) {
      return (
        <h3 key={idx} className="mt-7 font-mono text-base font-bold text-[#222429]">
          {trimmed.slice(4)}
        </h3>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h2 key={idx} className="mt-8 font-mono text-xl font-bold text-[#222429]">
          {trimmed.slice(3)}
        </h2>
      );
    }
    if (trimmed.startsWith('# ')) {
      return (
        <h2 key={idx} className="mt-8 font-mono text-xl font-bold text-[#222429]">
          {trimmed.slice(2)}
        </h2>
      );
    }
    const lines = trimmed.split('\n');
    if (lines.every((l) => l.trim().startsWith('- ') || l.trim().startsWith('* '))) {
      return (
        <ul key={idx} className="my-4 list-disc space-y-2 pl-6 text-sm leading-7 text-[#374151]">
          {lines.map((l, i) => (
            <li key={i}>{renderInlineLinks(l.trim().slice(2))}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={idx} className="my-4 whitespace-pre-line text-[15px] leading-7 text-[#374151]">
        {renderInlineLinks(trimmed)}
      </p>
    );
  });
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await fetchPublishedPost(slug);

  if (!post) {
    notFound();
  }

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt || post.content.slice(0, 155),
        url: `${SITE_URL}/blog/${post.slug}`,
        mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        author: {
          '@type': 'Person',
          name: post.author,
        },
        publisher: {
          '@type': 'Organization',
          name: 'TemporaMail',
          url: SITE_URL,
        },
        keywords: post.tags.join(', '),
        ...(post.coverImage ? { image: post.coverImage } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: `${SITE_URL}/blog/${post.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="bg-[#f5f6f8] pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      {/* Dark Charcoal Header Band */}
      <section className="w-full bg-[#222429] px-4 pt-7 pb-10 text-white sm:px-6">
        <div className="mx-auto max-w-[780px]">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#00c497] transition hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Articles
          </Link>

          <h1 className="mt-4 font-mono text-2xl font-bold leading-snug tracking-tight text-white sm:text-3xl">
            {post.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-xs text-[#9aa0ac]">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-[#00c497]" />
              {post.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#00c497]" />
              {formatDate(post.publishedAt)}
            </span>
          </div>

          {post.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-[#32343a] px-3 py-0.5 font-mono text-[11px] font-medium text-zinc-200"
                >
                  <Tag className="h-3 w-3 text-[#00c497]" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Article Body Card */}
      <article className="mx-auto max-w-[780px] px-4 pt-8 sm:px-6">
        <div className="overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]">
          {post.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.coverImage}
              alt={post.title}
              className="max-h-[380px] w-full object-cover"
            />
          )}
          <div className="p-6 sm:p-9">
            {post.excerpt && (
              <p className="mb-6 border-l-4 border-[#00c497] bg-[#f8f9fb] py-3 pr-4 pl-4 text-sm font-medium leading-relaxed text-[#4b5563]">
                {post.excerpt}
              </p>
            )}
            <div>{renderContentBlocks(post.content)}</div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-xl bg-[#222429] p-6 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="font-mono text-base font-bold text-white">
              Ready for a clean, spam-free inbox?
            </h2>
            <p className="mt-1 text-xs text-[#9aa0ac]">
              Generate a temporary email in one click, or get a virtual SMS number with GlobeVerify.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00c497] px-4 py-2 font-mono text-xs font-bold text-[#18191d] transition hover:bg-[#00b087]"
            >
              <Mail className="h-3.5 w-3.5" />
              Open Inbox
            </Link>
            <a
              href="https://globeverify.com"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ffea00] px-4 py-2 font-mono text-xs font-bold text-[#18191d] transition hover:bg-[#f5e000]"
            >
              <Smartphone className="h-3.5 w-3.5" />
              GlobeVerify
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}
