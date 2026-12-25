import type { MetadataRoute } from 'next';
import { fetchPublishedPosts } from '@/lib/blog';
import { LOCALES } from '@/lib/locales';
import { canonicalUrl } from '@/lib/seo';
import { USE_CASES } from '@/lib/useCases';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: canonicalUrl('/'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: canonicalUrl('/10-minute-mail'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: canonicalUrl('/temp-mail-for-otp'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: canonicalUrl('/disposable-email-api'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: canonicalUrl('/blog'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: canonicalUrl('/developers'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];

  const useCaseRoutes: MetadataRoute.Sitemap = USE_CASES.map((u) => ({
    url: canonicalUrl(`/temp-mail-for/${u.slug}`),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const localeRoutes: MetadataRoute.Sitemap = LOCALES.map((l) => ({
    url: canonicalUrl(`/${l.code}`),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const posts = await fetchPublishedPosts();
  const blogRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: canonicalUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.updatedAt || post.publishedAt),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...useCaseRoutes, ...localeRoutes, ...blogRoutes];
}
