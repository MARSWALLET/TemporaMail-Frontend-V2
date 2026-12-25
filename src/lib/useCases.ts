import type { FaqItem } from './seo';

export interface UseCaseEntry {
  readonly slug: string;
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly heading: string;
  readonly intro: string;
  readonly benefits: readonly string[];
  readonly faqs: readonly FaqItem[];
}

export const USE_CASES: readonly UseCaseEntry[] = [
  {
    slug: 'free-trials',
    name: 'Free Trials',
    title: 'Temp Mail for Free Trials: Stop Marketing Spam',
    description:
      'Try new SaaS apps and downloads with a free temporary email address. Receive confirmation links and OTP codes live without cluttering your inbox.',
    heading: 'Test Free Trials Without Giving Away Your Real Email',
    intro:
      'Evaluating new software tools often triggers weeks of drip campaigns and sales emails. Generate a clean temporary inbox on TemporaMail to verify your trial signup, receive your activation link in under a second, and keep your primary mailbox spotless.',
    benefits: [
      'Instant disposable address with zero signup required',
      'Sub-second SSE delivery for activation links and 6-digit OTPs',
      '1x1 marketing tracking pixels stripped automatically',
      'Extendable timer up to 60 minutes, or 24 hours with a free account',
    ],
    faqs: [
      {
        question: 'Can I use temporary email for software free trials?',
        answer:
          'Yes. Disposable email is ideal for evaluating demos, downloads, and short trials without exposing your personal inbox to ongoing promotional mail.',
      },
      {
        question: 'What if I decide to keep the service later?',
        answer:
          'If you love the product after testing, update your account email inside its settings to your permanent personal or work address before your temporary inbox expires.',
      },
    ],
  },
  {
    slug: 'discord',
    name: 'Discord',
    title: 'Temp Mail for Discord Verification & Testing',
    description:
      'Receive Discord email verification links instantly with TemporaMail. Fast zero-greylisting SMTP delivery plus GlobeVerify for SMS phone checks.',
    heading: 'Fast Temporary Email for Discord Verification',
    intro:
      'Testing a Discord bot, setting up a sandbox server, or keeping your personal email private? TemporaMail delivers Discord confirmation links in milliseconds and surfaces the verify button right at the top of the message.',
    benefits: [
      'Zero greylisting so verification links arrive immediately',
      'One-click extracted verification link with domain preview',
      'QR code transfer for mobile Discord app signups',
      'Pair with GlobeVerify when Discord also requests SMS phone verification',
    ],
    faqs: [
      {
        question: 'Does Discord require phone verification too?',
        answer:
          'Sometimes Discord requests SMS verification in addition to email. You can pair TemporaMail with our sister service GlobeVerify at globeverify.com for private virtual phone numbers.',
      },
      {
        question: 'Should I use temp mail for my main Discord account?',
        answer:
          'No. Temporary inboxes expire automatically, so only use disposable email for testing, bots, or throwaway accounts you do not need to recover later.',
      },
    ],
  },
  {
    slug: 'canva',
    name: 'Canva',
    title: 'Temp Mail for Canva Signups & OTP Codes',
    description:
      'Receive Canva 6-digit verification codes instantly on a free disposable email address with automatic 1-click OTP copy and tracker blocking.',
    heading: 'Receive Canva Verification Codes Privately',
    intro:
      'Need a quick design check or testing a brand template without subscribing to design newsletters? TemporaMail catches Canva 6-digit login and signup codes live over SSE and copies the OTP to your clipboard automatically.',
    benefits: [
      'Automatic 6-digit OTP detection and 1-click copy',
      'Clean sanitized HTML reader with opt-in images',
      'No ads, popups, or signup walls',
      'Works seamlessly on desktop and mobile browsers',
    ],
    faqs: [
      {
        question: 'How fast does the Canva OTP code arrive?',
        answer:
          'TemporaMail streams incoming messages over live Server-Sent Events with zero greylisting, so Canva verification codes typically appear within 1 to 3 seconds.',
      },
      {
        question: 'Can I keep the inbox open for 24 hours?',
        answer:
          'Yes. Create a free TemporaMail account to keep up to 3 saved addresses active for 24 hours.',
      },
    ],
  },
  {
    slug: 'figma',
    name: 'Figma',
    title: 'Temp Mail for Figma Prototypes & Guest Testing',
    description:
      'Use a clean temporary email address to verify Figma guest access, test design handoffs, and receive instant confirmation links without spam.',
    heading: 'Temporary Email for Figma Reviews and QA Testing',
    intro:
      'Designers and QA teams frequently test guest flows, team invites, and onboarding prototypes. TemporaMail gives you an instant disposable inbox so you can verify Figma invite links cleanly without creating extra aliases in your work Google Workspace.',
    benefits: [
      'Instant disposable address ready in one click',
      'Extracted invite and verify buttons at the top of the email',
      'Download any received email as a .eml file for bug reports',
      'Free REST API for automated UI test suites',
    ],
    faqs: [
      {
        question: 'Can I export verification emails for QA documentation?',
        answer:
          'Yes. Every message in TemporaMail includes a one-click .eml download button so you can attach proof to issue trackers.',
      },
      {
        question: 'Are tracking pixels blocked when opening emails?',
        answer:
          'Yes. Remote tracking pixels and scripts are stripped automatically before the email is displayed.',
      },
    ],
  },
  {
    slug: 'chatgpt',
    name: 'AI Tools',
    title: 'Temp Mail for AI Tools & App Demos',
    description:
      'Try new AI web apps, playgrounds, and demos with a free disposable email address. Instant OTP extraction and zero marketing spam.',
    heading: 'Try New AI Tools Without Flooding Your Real Inbox',
    intro:
      'Dozens of new AI tools launch every week, and nearly all of them gate access behind an email OTP. Use TemporaMail to test AI demos safely without handing your primary address to dozens of early-stage databases.',
    benefits: [
      'Auto-copy OTP mode copies 6-digit codes the instant they land',
      'Isolates experimental signups from your personal and work email',
      'Zero tracking pixels or script execution',
      'Pair with GlobeVerify if an AI platform also asks for SMS verification',
    ],
    faqs: [
      {
        question: 'Why use disposable email for testing new AI apps?',
        answer:
          'Early-stage apps frequently change privacy policies or get breached. Using a burner inbox keeps your real email address isolated from unknown databases.',
      },
      {
        question: 'How does Auto-Copy OTP work?',
        answer:
          'Leave the Auto-Copy OTP toggle active on the TemporaMail inbox bar. When a verification email arrives, the numeric code is copied to your clipboard automatically.',
      },
    ],
  },
  {
    slug: 'playwright',
    name: 'Playwright',
    title: 'Temp Mail for Playwright E2E Email Testing',
    description:
      'Eliminate flaky Playwright signup tests with the free TemporaMail REST and SSE API. Allocate fresh inboxes per worker and read JSON OTPs.',
    heading: 'Automated Temporary Email for Playwright E2E Tests',
    intro:
      'Shared Gmail test accounts break parallel Playwright runs. With TemporaMail, each Playwright worker creates its own isolated temporary inbox via POST /api/v1/inbox and reads the extracted OTP code directly from JSON with zero CAPTCHA friction.',
    benefits: [
      '500 free API requests per day with scoped tm_live_ keys',
      'Pre-extracted otp and links fields in every message JSON',
      'Server-Sent Events (SSE) stream eliminates brittle sleep loops',
      'Machine-readable OpenAPI 3.1 spec at /openapi.json',
    ],
    faqs: [
      {
        question: 'Do Playwright API calls hit a CAPTCHA?',
        answer:
          'No. Requests authenticated with a Bearer API key automatically bypass browser Turnstile CAPTCHA checks.',
      },
      {
        question: 'Where can I copy a working Playwright test snippet?',
        answer:
          'Visit /developers for ready-to-paste Playwright, Node.js, Python, and cURL recipes, or read /docs.md.',
      },
    ],
  },
];

export function getUseCaseBySlug(slug: string): UseCaseEntry | undefined {
  return USE_CASES.find((u) => u.slug === slug.toLowerCase());
}
