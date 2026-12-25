import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/seo';

const PUBLIC_ALLOW = [
  '/',
  '/10-minute-mail',
  '/temp-mail-for-otp',
  '/disposable-email-api',
  '/temp-mail-for/',
  '/blog',
  '/blog/',
  '/developers',
  '/es',
  '/fr',
  '/pt',
  '/id',
  '/llms.txt',
  '/llms-full.txt',
  '/openapi.json',
  '/docs.md',
  '/sitemap.xml',
];

const PRIVATE_DISALLOW = [
  '/dashboard',
  '/settings',
  '/login',
  '/signup',
  '/verify',
  '/reset-password',
  '/forgot-password',
];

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
    sitemap: `${siteConfig.baseUrl}/sitemap.xml`,
    host: siteConfig.baseUrl,
  };
}
