import type { ReactNode } from 'react';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Developer API Quickstart & Code Recipes',
  description:
    'Copy-paste cURL, Node.js, Python, and Playwright examples for the TemporaMail temporary email REST and SSE API with automatic OTP extraction.',
  path: '/developers',
  keywords: [
    'temporamail api docs',
    'temp mail api examples',
    'playwright otp email test',
    'python disposable email api',
  ],
});

export default function DevelopersLayout({ children }: { readonly children: ReactNode }) {
  return <>{children}</>;
}
