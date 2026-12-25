import { BookOpen } from 'lucide-react';
import { BlogListClient } from '@/components/BlogListClient';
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

      {/* Searchable & Filterable Articles Grid */}
      <section className="mx-auto max-w-[920px] px-4 pt-10 sm:px-6">
        <BlogListClient posts={posts} />
      </section>
    </div>
  );
}
