import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/blog';

const PUBLIC_ALLOW = ['/', '/blog', '/developers', '/llms.txt', '/sitemap.xml'];
const PRIVATE_DISALLOW = ['/dashboard', '/settings', '/verify', '/reset-password', '/forgot-password'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'OAI-SearchBot',
          'GPTBot',
          'ChatGPT-User',
          'PerplexityBot',
          'ClaudeBot',
          'Applebot',
        ],
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
