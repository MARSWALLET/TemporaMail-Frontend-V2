import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, Tag } from 'lucide-react';
import { fetchPublishedPosts } from '@/lib/blog';
import {
  buildBreadcrumbNode,
  buildOrganizationNode,
  buildPageMetadata,
  canonicalUrl,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildPageMetadata({
  title: 'Blog & Privacy Guides',
  description:
    'Guides on temporary email, disposable inboxes, online privacy, OTP verification, anti-tracking, and automated email testing with TemporaMail.',
  path: '/blog',
  keywords: ['temp mail blog', 'disposable email guides', 'email privacy', 'otp verification'],
});

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default async function BlogIndexPage() {
  const posts = await fetchPublishedPosts();

  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildBreadcrumbNode([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
      ]),
      {
        '@type': 'Blog',
        name: 'TemporaMail Blog',
        url: canonicalUrl('/blog'),
        description:
          'Privacy guides, disposable email tutorials, OTP verification tips, and developer automation articles.',
        blogPost: posts.map((p) => ({
          '@type': 'BlogPosting',
          headline: p.title,
          description: p.excerpt,
          url: canonicalUrl(`/blog/${p.slug}`),
          datePublished: p.publishedAt,
          dateModified: p.updatedAt,
          author: { '@type': 'Person', name: p.author },
        })),
      },
    ],
  };

  return (
    <div className="bg-[#f5f6f8] pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      {/* Dark Charcoal v2 Hero Band */}
      <section className="w-full bg-[#222429] px-4 pt-8 pb-11 text-white sm:px-6">
        <div className="mx-auto max-w-[920px] text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#32343a] px-3.5 py-1 font-mono text-xs font-semibold text-[#00c497]">
            <BookOpen className="h-3.5 w-3.5" />
            TemporaMail Blog
          </div>
          <h1 className="mt-4 font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Privacy Guides, Security &amp; News
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#9aa0ac]">
            Learn how to protect your inbox from spam, automate OTP testing, and stay anonymous
            online.
          </p>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="mx-auto max-w-[920px] px-4 pt-10 sm:px-6">
        {posts.length === 0 ? (
          <div className="rounded-xl border border-[#e7eaef] bg-white p-12 text-center shadow-xs">
            <BookOpen className="mx-auto mb-3 h-9 w-9 text-[#c5cad3]" />
            <h2 className="font-mono text-base font-bold text-[#222429]">No articles yet</h2>
            <p className="mt-1.5 text-sm text-[#6b7280]">
              New privacy and developer guides will appear here as soon as they are published.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#00c497] px-5 py-2.5 font-mono text-xs font-bold text-white transition hover:bg-[#00b087]"
            >
              Back to Live Inbox
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)] transition hover:-translate-y-0.5 hover:border-[#00c497]"
              >
                {post.coverImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="h-44 w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#8e94a0]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-[#00c497]" />
                      {formatDate(post.publishedAt)}
                    </span>
                    <span>·</span>
                    <span>{post.author}</span>
                  </div>

                  <h2 className="mt-2.5 font-mono text-base font-bold text-[#222429] transition group-hover:text-[#00a67f]">
                    {post.title}
                  </h2>

                  {post.excerpt && (
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#6b7280]">
                      {post.excerpt}
                    </p>
                  )}

                  {post.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 rounded-full bg-[#f5f6f8] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#4b5563]"
                        >
                          <Tag className="h-2.5 w-2.5 text-[#00c497]" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 inline-flex items-center gap-1 font-mono text-xs font-bold text-[#00a67f]">
                    Read article
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
