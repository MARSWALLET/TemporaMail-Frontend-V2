import type { Metadata } from 'next';

const RAW_BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '') || 'https://temporamail.site';

export const siteConfig = {
  baseUrl: RAW_BASE_URL,
  brandName: 'TemporaMail',
  legalName: 'TemporaMail',
  contactEmail: 'support@temporamail.site',
  defaultLogo: '/icons/icon-512.png',
  defaultOgImage: '/og-image.png',
  sisterBrand: {
    name: 'GlobeVerify',
    url: 'https://globeverify.com',
    description: 'Virtual phone numbers and instant SMS OTP verification worldwide.',
  },
  defaultKeywords: [
    'temporary email',
    'temp mail',
    'disposable email',
    '10 minute mail',
    'temp mail for otp',
    'burner email',
    'free temporary email',
    'disposable email api',
    'anonymous email',
    'temporamail',
  ] as readonly string[],
} as const;

export function canonicalUrl(path: string): string {
  const clean = path.trim();
  if (!clean || clean === '/') return `${siteConfig.baseUrl}/`;
  const normalized = clean.startsWith('/') ? clean : `/${clean}`;
  return `${siteConfig.baseUrl}${normalized.replace(/\/+$/, '')}`;
}

export function estimateReadingTime(text: string): number {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export interface PageMetadataInput {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly keywords?: readonly string[];
  readonly ogType?: 'website' | 'article';
  readonly ogImage?: string;
  readonly noIndex?: boolean;
}

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const url = canonicalUrl(input.path);
  const image = input.ogImage?.trim() || `${siteConfig.baseUrl}${siteConfig.defaultOgImage}`;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords ? [...input.keywords] : [...siteConfig.defaultKeywords],
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: input.ogType ?? 'website',
      siteName: siteConfig.brandName,
      url,
      title: input.title,
      description: input.description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: `${siteConfig.brandName} social preview`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [image],
    },
    robots: input.noIndex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        },
  };
}

// --- Shared Schema.org JSON-LD Builders ---

export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface BreadcrumbItem {
  readonly name: string;
  readonly path: string;
}

export function buildOrganizationNode() {
  return {
    '@type': 'Organization',
    '@id': `${siteConfig.baseUrl}/#organization`,
    name: siteConfig.brandName,
    legalName: siteConfig.legalName,
    url: `${siteConfig.baseUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${siteConfig.baseUrl}${siteConfig.defaultLogo}`,
      width: 512,
      height: 512,
    },
    image: `${siteConfig.baseUrl}${siteConfig.defaultOgImage}`,
    email: siteConfig.contactEmail,
    sameAs: [siteConfig.sisterBrand.url],
    subOrganization: {
      '@type': 'Organization',
      name: siteConfig.sisterBrand.name,
      url: siteConfig.sisterBrand.url,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: siteConfig.contactEmail,
      availableLanguage: ['English'],
    },
  };
}

export function buildWebSiteNode() {
  return {
    '@type': 'WebSite',
    '@id': `${siteConfig.baseUrl}/#website`,
    name: siteConfig.brandName,
    url: `${siteConfig.baseUrl}/`,
    publisher: { '@id': `${siteConfig.baseUrl}/#organization` },
  };
}

export function buildSoftwareAppNode() {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${siteConfig.baseUrl}/#app`,
    name: siteConfig.brandName,
    url: `${siteConfig.baseUrl}/`,
    applicationCategory: 'CommunicationApplication',
    operatingSystem: 'Web, iOS, Android',
    areaServed: 'Worldwide',
    publisher: { '@id': `${siteConfig.baseUrl}/#organization` },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
    description:
      'Free receive-only temporary disposable email generator with real-time SSE delivery, 1-click OTP extraction, tracker blocking, and a developer REST API.',
  };
}

export function buildFaqNode(faqs: readonly FaqItem[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbNode(items: readonly BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function buildArticleNode(input: {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly author: string;
  readonly publishedAt: string;
  readonly updatedAt: string;
  readonly tags: readonly string[];
  readonly coverImage?: string;
}) {
  const url = canonicalUrl(`/blog/${input.slug}`);
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: input.title,
    description: input.description,
    url,
    mainEntityOfPage: url,
    datePublished: input.publishedAt,
    dateModified: input.updatedAt,
    author: {
      '@type': 'Person',
      name: input.author,
    },
    publisher: { '@id': `${siteConfig.baseUrl}/#organization` },
    keywords: input.tags.join(', '),
    image: input.coverImage?.trim() || `${siteConfig.baseUrl}${siteConfig.defaultOgImage}`,
  };
}
