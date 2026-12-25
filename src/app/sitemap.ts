import type { MetadataRoute } from 'next';
import { fetchPublishedPosts } from '@/lib/blog';
import { LOCALES } from '@/lib/locales';
import { canonicalUrl } from '@/lib/seo';
import { USE_CASES } from '@/lib/useCases';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();

  const add = (
    path: string,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
    priority: number,
    lastModified: Date = now,
  ) => {
    const url = canonicalUrl(path);
    entries.set(url, { url, lastModified, changeFrequency, priority });
  };

  add('/', 'daily', 1.0);
  add('/10-minute-mail', 'weekly', 0.9);
  add('/temp-mail-for-otp', 'weekly', 0.9);
  add('/disposable-email-api', 'weekly', 0.9);
  add('/blog', 'daily', 0.9);
  add('/developers', 'weekly', 0.8);

  for (const u of USE_CASES) {
    add(`/temp-mail-for/${u.slug}`, 'weekly', 0.85);
  }

  for (const l of LOCALES) {
    add(`/${l.code}`, 'weekly', 0.85);
  }

  const posts = await fetchPublishedPosts();
  for (const post of posts) {
    const parsedDate = new Date(post.updatedAt || post.publishedAt);
    const validDate = Number.isNaN(parsedDate.getTime()) ? now : parsedDate;
    add(`/blog/${post.slug}`, 'weekly', 0.8, validDate);
  }

  return Array.from(entries.values());
}
