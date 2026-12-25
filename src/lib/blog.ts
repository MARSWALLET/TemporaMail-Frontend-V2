import { API_BASE_URL } from './api';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://temporamail.site';

export interface BlogSummary {
  readonly id: number;
  readonly slug: string;
  readonly title: string;
  readonly excerpt: string;
  readonly coverImage: string;
  readonly author: string;
  readonly tags: readonly string[];
  readonly publishedAt: string;
  readonly updatedAt: string;
}

export interface BlogPost extends BlogSummary {
  readonly content: string;
}

const FALLBACK_POSTS: readonly BlogPost[] = [
  {
    id: 1001,
    slug: 'what-is-temporary-email-how-disposable-email-works',
    title: 'What Is a Temporary Email? How Disposable Email Protects Your Privacy',
    excerpt:
      'Learn what a temporary disposable email address is, how it stops spam and data breaches, and when to use a burner inbox instead of your primary email.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['temp-mail', 'privacy', 'disposable-email', 'security'],
    publishedAt: '2026-12-21T21:00:00.000Z',
    updatedAt: '2026-12-21T21:00:00.000Z',
    content: `## What is a temporary email address?

A temporary email address (also called disposable email, temp mail, burner email, or 10-minute mail) is a short-lived, receive-only inbox created instantly without registration. You use it to sign up on websites, receive verification codes (OTPs), or download gated resources, and once the timer expires, the inbox and all messages are permanently deleted.

## How disposable email works behind the scenes

Modern temporary email services like [TemporaMail](https://temporamail.site) generate a cryptographically random mailbox on an active mail domain and listen directly on SMTP. The moment a website sends a confirmation email, it is parsed, stripped of tracking pixels and scripts, and pushed straight to your browser over Server-Sent Events (SSE) in milliseconds.

- Zero signup or personal information required
- Receive-only architecture prevents spam abuse
- Automatic HTML sanitization strips hidden 1x1 tracking pixels and JavaScript
- Automatic expiration wipes messages and attachments from memory and storage

## Top reasons people use disposable email

Using your real email address on every website exposes you to marketing lists, credential-stuffing leaks, and cross-site tracking. A burner inbox isolates untrusted signups from your personal or work mailbox.

- Testing new apps, AI tools, and SaaS free trials without newsletter clutter
- Joining public Wi-Fi portals, forums, and one-off downloads
- Protecting your real identity from third-party data brokers
- QA engineers testing signup and password-reset flows safely`,
  },
  {
    id: 1002,
    slug: 'how-to-receive-otp-verification-codes-without-real-email',
    title: 'How to Receive OTP & Verification Codes Without Using Your Real Email',
    excerpt:
      'Get instant email OTP codes and confirmation links in under a second with zero greylisting, plus how to handle SMS phone verification when sites ask for both.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['otp', 'verification', 'temp-mail', 'sms-otp'],
    publishedAt: '2026-12-21T20:00:00.000Z',
    updatedAt: '2026-12-21T20:00:00.000Z',
    content: `## Why verification emails often get delayed or lost

Many disposable email sites rely on slow polling or greylisted mail servers, causing 6-digit verification codes to arrive after they have already expired. TemporaMail runs a zero-greylisting SMTP pipeline that pushes incoming emails over live SSE and extracts the OTP code automatically for one-click copy.

## Step-by-step: Receive an email OTP privately

- Open [TemporaMail](https://temporamail.site) to generate an instant disposable email address.
- Click Copy (or scan the QR code to transfer the address to your phone).
- Paste the temporary address into the website or app signup form.
- Stay on the tab: the 6-digit OTP code and primary verification button are automatically extracted and surfaced at the top of the message the moment the email arrives.

## What if a website also asks for phone number (SMS) verification?

Increasingly, platforms verify both an email address and a mobile phone number via SMS OTP. While TemporaMail protects your email inbox, you should avoid entering your personal phone number on untrusted sites too.

For fast, private virtual phone numbers and instant SMS OTP delivery worldwide, pair TemporaMail with our sister service [GlobeVerify](https://globeverify.com).`,
  },
  {
    id: 1003,
    slug: '10-minute-mail-vs-24-hour-temporary-email',
    title: '10 Minute Mail vs 24-Hour Temporary Email: Which Disposable Inbox Should You Use?',
    excerpt:
      'Compare 10-minute mail against 24-hour saved temporary inboxes, custom aliases, and multi-domain disposable addresses to pick the right privacy tool.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['10-minute-mail', 'disposable-email', 'comparison', 'custom-alias'],
    publishedAt: '2026-12-21T19:00:00.000Z',
    updatedAt: '2026-12-21T19:00:00.000Z',
    content: `## The difference between 10-minute mail and 24-hour temporary email

A [10 minute mail](/10-minute-mail) inbox is designed for instant, throwaway tasks: grab a single confirmation link, verify a download, and walk away. A 24-hour temporary inbox gives you enough persistence to finish multi-step onboarding, wait for delayed approval emails, or run day-long QA tests without losing access.

## When 10-minute temporary email is best

- One-time downloads, whitepapers, and gated PDFs
- Quick newsletter or forum access
- Instant OTP codes that arrive within seconds
- Maximum anonymity with zero account creation

## When a 24-hour saved inbox with a custom alias wins

- Waiting for delayed account activation or beta invites
- Testing multi-step onboarding emails (welcome email, digest, password reset)
- Choosing a memorable custom name instead of random characters
- Programmatic access via REST API keys`,
  },
  {
    id: 1004,
    slug: 'automate-email-otp-testing-playwright-cypress-api',
    title: 'How to Automate Email & OTP Verification Testing in Playwright, Cypress, and Python',
    excerpt:
      'Use the TemporaMail REST and SSE API to allocate fresh disposable inboxes in CI/CD, extract 6-digit OTP codes automatically, and eliminate flaky E2E signup tests.',
    coverImage: '',
    author: 'TemporaMail Engineering',
    tags: ['api', 'playwright', 'developers', 'qa-testing', 'otp'],
    publishedAt: '2026-12-21T18:00:00.000Z',
    updatedAt: '2026-12-21T18:00:00.000Z',
    content: `## Why end-to-end signup tests break on email verification

Hardcoding a shared Gmail test account in Playwright or Cypress creates race conditions, rate limits, and flaky CI pipelines. The clean engineering pattern is to allocate a fresh, isolated temporary inbox per test run and read the structured OTP or verification link via API.

## How the TemporaMail Developer API works

TemporaMail provides a lightweight REST and Server-Sent Events (SSE) API built specifically for developers and QA automation. Scoped API keys bypass browser CAPTCHAs and return pre-parsed JSON including extracted otp codes and links arrays.

- POST /api/v1/inbox to allocate a new disposable address in one HTTP call
- GET /api/v1/inbox/:address/messages to list incoming emails with hasOtp flags
- GET /api/v1/inbox/:address/messages/:id to fetch sanitized HTML, plain text, extracted otp, and links
- Visit our [Developer API Docs](/developers) or [Disposable Email API](/disposable-email-api) for copy-paste recipes.`,
  },
  {
    id: 1005,
    slug: 'stop-email-tracking-pixels-spam-data-breaches',
    title: 'How to Stop Email Tracking Pixels, Spam Lists, and Data Breach Exposure',
    excerpt:
      'Discover how marketing emails silently track your IP address and open times with 1x1 spy pixels, and how sanitized temporary inboxes block them completely.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['privacy', 'security', 'anti-tracking', 'spam-protection'],
    publishedAt: '2026-12-21T17:00:00.000Z',
    updatedAt: '2026-12-21T17:00:00.000Z',
    content: `## How email tracking pixels spy on you

Most promotional and onboarding emails embed an invisible 1x1 remote image hosted on a tracking server. The instant your email client loads that image, the sender learns your IP address, approximate city, device type, and exact timestamp.

## How TemporaMail blocks trackers automatically

- Strict HTML sanitization strips scripts, iframes, forms, and unsafe event handlers before rendering.
- Remote tracking pixels are stripped by default so senders cannot fingerprint your IP.
- Dangerous executable attachments are rejected at the SMTP layer.
- Short-lived isolated addresses ensure a breach on one site can never be correlated with your real identity.`,
  },
  {
    id: 1006,
    slug: 'best-free-temp-mail-for-signups-trials-qa',
    title: 'Best Free Temporary Email for Signups, Free Trials, and QA Testing',
    excerpt:
      'What makes a great free disposable email service: instant SSE delivery, OTP extraction, clean domains, mobile QR transfer, and a free developer API.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['best-temp-mail', 'free-trials', 'signups', 'disposable-email'],
    publishedAt: '2026-12-21T16:00:00.000Z',
    updatedAt: '2026-12-21T16:00:00.000Z',
    content: `## What to look for in a reliable temporary email service

Not all disposable email providers are equal. Many free services suffer from slow mail queues, cluttered ads, broken mobile layouts, or missing developer tools. A modern temporary email platform should be fast, private, and effortless on both desktop and mobile.

## Key features that matter most

- Sub-second live delivery via Server-Sent Events (no manual refreshing)
- Automatic 1-click OTP code and verification link extraction
- Clean, sanitized HTML email viewing with tracker blocking
- Mobile QR code transfer so you can move an address from desktop to phone in one scan
- Optional free accounts for 24-hour retention, custom aliases, and REST API keys

Whenever a signup form asks for SMS phone verification in addition to email, pair [TemporaMail](https://temporamail.site) with [GlobeVerify](https://globeverify.com).`,
  },
];

export async function fetchPublishedPosts(): Promise<BlogSummary[]> {
  const merged = new Map<string, BlogSummary>();

  // Start with built-in flagship posts so /blog and /sitemap.xml are never empty
  for (const { content: _content, ...summary } of FALLBACK_POSTS) {
    merged.set(summary.slug, summary);
  }

  // Merge live DB posts on top (live DB edits & new Admin posts take priority by slug)
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/blog`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as { posts?: BlogSummary[] };
      if (Array.isArray(data.posts)) {
        for (const p of data.posts) {
          if (p && typeof p.slug === 'string') {
            merged.set(p.slug.toLowerCase(), p);
          }
        }
      }
    }
  } catch {
    // Keep built-in posts when API is temporarily unreachable
  }

  return Array.from(merged.values()).sort(
    (a, b) => Date.parse(b.publishedAt || b.updatedAt) - Date.parse(a.publishedAt || a.updatedAt),
  );
}

export async function fetchPublishedPost(slug: string): Promise<BlogPost | null> {
  const normalized = slug.trim().toLowerCase();
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/blog/${encodeURIComponent(normalized)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      return (await res.json()) as BlogPost;
    }
  } catch {
    // Fall back to built-in post if available
  }
  return FALLBACK_POSTS.find((p) => p.slug === normalized) ?? null;
}
