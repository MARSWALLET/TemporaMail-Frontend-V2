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
  {
    id: 1007,
    slug: 'temp-mail-for-chatgpt-openai-ai-tools',
    title: 'How to Use a Temporary Email for ChatGPT, AI Tools, and SaaS Trials',
    excerpt:
      'Test new AI apps, image generators, and SaaS free trials safely with a disposable inbox that receives instant verification links without flooding your main email.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['ai-tools', 'free-trials', 'temp-mail', 'otp'],
    publishedAt: '2026-12-25T14:00:00.000Z',
    updatedAt: '2026-12-25T14:00:00.000Z',
    content: `## Why use a temporary email when testing AI tools

Dozens of new AI writers, video generators, and coding assistants launch every week. Almost all of them require an email signup before you can run a single prompt, and many immediately add your address to daily drip campaigns. Using a disposable address lets you evaluate tools without giving away your real inbox.

## Best practices for AI and SaaS trial signups

- Open [TemporaMail](https://temporamail.site) and copy your instant address in one click.
- Use our [Temp Mail for OTP](/temp-mail-for-otp) workflow so 6-digit verification codes and magic links pop up immediately.
- If you think you may return later in the day, sign in for a free 24-hour saved inbox on your dashboard.
- Keep your personal email reserved strictly for paid tools you decide to keep long term.

## Handling phone verification on AI platforms

Some AI services also request an SMS verification code to prevent bot abuse. When you want to keep your personal mobile number private as well, pair your burner inbox with a virtual number from [GlobeVerify](https://globeverify.com).`,
  },
  {
    id: 1008,
    slug: 'temp-mail-for-discord-verification-guide',
    title: 'Temp Mail for Discord: How to Verify a Testing or Alt Account Safely',
    excerpt:
      'Learn how to receive Discord email verification links quickly using a clean disposable inbox, and when to switch to a 24-hour saved address.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['discord', 'verification', 'temp-mail', 'privacy'],
    publishedAt: '2026-12-25T13:00:00.000Z',
    updatedAt: '2026-12-25T13:00:00.000Z',
    content: `## When a temporary email makes sense for Discord

Community moderators, bot developers, and privacy-focused users often create secondary Discord accounts to test server permissions, onboarding flows, or bot commands. Using a clean disposable inbox keeps those testing accounts completely separate from your main identity.

## How to verify your Discord email in seconds

- Visit our dedicated [Temp Mail for Discord](/temp-mail-for/discord) page or the [TemporaMail homepage](https://temporamail.site).
- Copy the generated address and paste it into Discord registration.
- Watch the live inbox: the Discord confirmation email arrives in under a second over Server-Sent Events.
- Click the extracted Open Verification Link button to confirm the account immediately.

## Need to keep the inbox longer than 10 minutes?

If you are building a Discord bot or testing invite flows over several hours, create a free TemporaMail account to hold saved addresses for up to 24 hours with a custom local part.`,
  },
  {
    id: 1009,
    slug: 'temp-mail-for-instagram-tiktok-social-media',
    title: 'Temporary Email for Instagram, TikTok, and Social Media Signups',
    excerpt:
      'Protect your personal email from social media tracking, marketing emails, and credential leaks with a fast disposable inbox built for instant OTP codes.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['instagram', 'social-media', 'otp', 'privacy'],
    publishedAt: '2026-12-25T12:00:00.000Z',
    updatedAt: '2026-12-25T12:00:00.000Z',
    content: `## Why social apps aggressively collect your email

Social networks use your email address not only for login, but also to match your contact graph, link ad profiles across devices, and send re-engagement alerts. Separating casual browsing or brand-research accounts from your personal email drastically reduces your digital footprint.

## Receiving social media confirmation codes smoothly

- Start on [Temp Mail for Instagram](/temp-mail-for/instagram) or [TemporaMail](https://temporamail.site) for an instant inbox.
- Enter the temporary address during signup and wait a few seconds with the tab open.
- TemporaMail automatically extracts the 6-digit confirmation code so you can copy it in one click.
- Never use a disposable email for an account you intend to recover months later, because expired inboxes are permanently wiped for your privacy.

## Pairing with SMS verification

If Instagram or TikTok also prompts for a phone number check, you can protect your real SIM number using a dedicated virtual number on [GlobeVerify](https://globeverify.com).`,
  },
  {
    id: 1010,
    slug: 'temp-mail-vs-gmail-plus-aliasing-proton-hide-my-email',
    title: 'Temp Mail vs Gmail Plus Addressing vs Hide My Email: Which Should You Use?',
    excerpt:
      'Compare true disposable email addresses against Gmail +alias tricks and forwarding aliases to choose the right privacy layer for every signup.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['comparison', 'privacy', 'disposable-email', 'security'],
    publishedAt: '2026-12-25T11:00:00.000Z',
    updatedAt: '2026-12-25T11:00:00.000Z',
    content: `## Three ways people hide their real email address

Not every signup needs the same privacy tool. Understanding the difference between Gmail plus addressing, forwarding aliases, and true temporary email helps you avoid leaks while keeping important accounts recoverable.

## Gmail plus addressing (name+site@gmail.com)

- Easy to create on the fly with zero extra tools.
- Weak privacy: anyone can strip "+site" to uncover your real Gmail address in one line of code.
- All spam still lands in your primary mailbox unless you manually maintain filters.

## Forwarding aliases (Hide My Email, SimpleLogin)

- Great for long-term accounts like shopping, banking, or subscriptions you want to keep.
- Requires creating and managing a paid or linked account.
- Messages still forward into your real inbox until you manually disable the alias.

## True temporary email (TemporaMail)

- Best for one-time downloads, free trials, forums, public Wi-Fi, and QA testing.
- Zero connection to your real email address and zero registration required.
- Automatically self-destructs after [10 minutes](/10-minute-mail) or 24 hours on a free account, leaving nothing behind.`,
  },
  {
    id: 1011,
    slug: 'how-to-stop-data-breach-leaks-with-disposable-email',
    title: 'How to Stop Data Breach Leaks Using Disposable Email Isolation',
    excerpt:
      'Every website you register on is a future breach risk. Learn how isolating low-trust signups with disposable email prevents phishing and credential stuffing.',
    coverImage: '',
    author: 'TemporaMail Security',
    tags: ['security', 'data-breach', 'privacy', 'anti-phishing'],
    publishedAt: '2026-12-25T10:00:00.000Z',
    updatedAt: '2026-12-25T10:00:00.000Z',
    content: `## Why one small website breach puts your whole inbox at risk

When a minor forum, contest page, or PDF download site gets breached, attackers dump the database of email addresses and sell it to spam and phishing networks. Because your primary email is tied to your bank, work, and cloud accounts, that single leak triggers years of targeted phishing.

## The disposable email isolation strategy

- Tier 1 (Primary email): Banking, government, healthcare, and core cloud accounts only.
- Tier 2 (Saved 24h inbox or alias): Ongoing trials, testing accounts, and developer workflows.
- Tier 3 (Instant [10 minute mail](/10-minute-mail)): Untrusted websites, gated downloads, coupon popups, and public Wi-Fi portals.

## Built-in safety inside TemporaMail

Every email delivered to TemporaMail passes through strict HTML sanitization that strips scripts, forms, and hidden tracking pixels, while dangerous executable attachments are blocked at the SMTP edge.`,
  },
  {
    id: 1012,
    slug: 'temp-mail-for-public-wifi-captive-portals',
    title: 'Why You Should Always Use a Temporary Email on Airport and Hotel Wi-Fi',
    excerpt:
      'Public Wi-Fi captive portals often sell guest emails to marketing brokers. Use a quick burner address to get online in seconds without lifelong spam.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['public-wifi', 'travel-privacy', 'temp-mail', 'spam-protection'],
    publishedAt: '2026-12-25T09:00:00.000Z',
    updatedAt: '2026-12-25T09:00:00.000Z',
    content: `## The hidden cost of "free" airport and cafe Wi-Fi

Most airport lounges, hotels, and coffee shops require an email address on their captive portal before unlocking internet access. Buried in the terms of service is almost always a clause allowing the Wi-Fi vendor to share your email with advertising partners.

## How to bypass Wi-Fi marketing lists cleanly

- Before connecting, or using mobile data for five seconds, open [TemporaMail](https://temporamail.site).
- Copy the disposable address and paste it into the hotel or airport Wi-Fi login screen.
- If the portal sends a confirmation link to stay online beyond 15 minutes, click it directly from your live inbox.
- Once your flight boards, the temporary inbox expires automatically and you never see a single hotel promo email again.`,
  },
  {
    id: 1013,
    slug: 'temp-mail-for-developers-ci-cd-webhooks-sse',
    title: 'Building Flake-Free CI/CD Email Tests with REST APIs and Server-Sent Events',
    excerpt:
      'Replace brittle sleep timers and shared test mailboxes in GitHub Actions with on-demand temporary inboxes, SSE streaming, and automatic OTP JSON extraction.',
    coverImage: '',
    author: 'TemporaMail Engineering',
    tags: ['api', 'ci-cd', 'developers', 'sse', 'qa-testing'],
    publishedAt: '2026-12-25T08:00:00.000Z',
    updatedAt: '2026-12-25T08:00:00.000Z',
    content: `## Why sleep(10000) ruins automated email tests

Polling a shared IMAP inbox with arbitrary sleep delays makes E2E signup tests slow and unreliable. Parallel CI workers collide on the same mailbox, pick up each other's verification codes, and fail randomly right before a release.

## The event-driven disposable inbox pattern

With the [TemporaMail Disposable Email API](/disposable-email-api), every test case allocates its own isolated inbox in a single POST call and listens for incoming mail in real time.

- Allocate an isolated address with POST /api/v1/inbox (automatically saved to your dashboard unless you pass saveToDashboard: false).
- Trigger your application signup or password-reset flow against that fresh address.
- Stream the arrival via SSE at /api/v1/inbox/:address/stream or fetch the parsed JSON message immediately.
- Read the pre-extracted otp field and links array without writing fragile HTML regexes.

Explore full curl, Node.js, and Python examples on our [Developer API page](/developers).`,
  },
  {
    id: 1014,
    slug: 'disposable-email-for-shopping-coupons-promo-codes',
    title: 'How to Claim First-Order Discount Codes Without Getting Flooded by Promo Spam',
    excerpt:
      'Want the 15% welcome coupon popup without signing up for 200 marketing emails a year? Use a disposable inbox to grab promo codes cleanly.',
    coverImage: '',
    author: 'TemporaMail Team',
    tags: ['shopping', 'coupons', 'spam-protection', 'temp-mail'],
    publishedAt: '2026-12-25T07:00:00.000Z',
    updatedAt: '2026-12-25T07:00:00.000Z',
    content: `## The welcome-coupon spam trap

Nearly every online store greets visitors with a popup offering 10% or 15% off your first order in exchange for your email address. Even after you click unsubscribe, many retail brands share customer lists across sibling stores and seasonal campaigns.

## How to get the coupon code and keep your inbox clean

- Open [TemporaMail](https://temporamail.site) in a second tab and copy your temporary email.
- Enter the temporary address into the store's discount popup.
- Copy the promo code the moment the welcome email arrives in your live inbox.
- At actual checkout, use your real email (or a dedicated shopping alias) so you still receive your order receipt, shipping tracking, and warranty emails safely.`,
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
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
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
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      return (await res.json()) as BlogPost;
    }
  } catch {
    // Fall back to built-in post if available
  }
  return FALLBACK_POSTS.find((p) => p.slug === normalized) ?? null;
}
