'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Check, Code2, Copy, KeyRound, Smartphone, Terminal } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

type LangTab = 'curl' | 'node' | 'python' | 'playwright';

const SNIPPETS: Record<LangTab, { readonly label: string; readonly code: string }> = {
  curl: {
    label: 'cURL',
    code: `# 1. Create a temporary inbox (API key skips CAPTCHA)
curl -s -X POST ${API_BASE_URL}/api/v1/inbox \\
  -H "Authorization: Bearer tm_live_YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"ttlMinutes": 60}'

# 2. Stream incoming messages in real time (SSE)
curl -N ${API_BASE_URL}/api/v1/inbox/YOUR_ADDRESS/stream

# 3. Read full message with extracted OTP
curl -s ${API_BASE_URL}/api/v1/inbox/YOUR_ADDRESS/messages/MESSAGE_ID \\
  -H "Authorization: Bearer tm_live_YOUR_API_KEY"`,
  },
  node: {
    label: 'Node.js / TypeScript',
    code: `const API = '${API_BASE_URL}/api/v1';
const headers = {
  Authorization: 'Bearer tm_live_YOUR_API_KEY',
  'Content-Type': 'application/json',
};

// 1. Allocate an inbox
const { address } = await fetch(\`\${API}/inbox\`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ ttlMinutes: 30 }),
}).then((r) => r.json());

// 2. Poll or stream until OTP email arrives
const { messages } = await fetch(\`\${API}/inbox/\${encodeURIComponent(address)}/messages\`, { headers })
  .then((r) => r.json());

const full = await fetch(\`\${API}/inbox/\${encodeURIComponent(address)}/messages/\${messages[0].id}\`, { headers })
  .then((r) => r.json());

console.log('Extracted OTP:', full.otp);`,
  },
  python: {
    label: 'Python',
    code: `import requests

API = "${API_BASE_URL}/api/v1"
HEADERS = {"Authorization": "Bearer tm_live_YOUR_API_KEY"}

# 1. Create a disposable inbox
inbox = requests.post(f"{API}/inbox", json={"ttlMinutes": 30}, headers=HEADERS).json()
address = inbox["address"]

# 2. Fetch messages & read extracted OTP
msgs = requests.get(f"{API}/inbox/{address}/messages", headers=HEADERS).json()["messages"]
full = requests.get(f"{API}/inbox/{address}/messages/{msgs[0]['id']}", headers=HEADERS).json()
print("OTP:", full["otp"], "Links:", full["links"])`,
  },
  playwright: {
    label: 'Playwright E2E',
    code: `import { test, expect } from '@playwright/test';

test('signup email verification flow', async ({ page, request }) => {
  const headers = { Authorization: \`Bearer \${process.env.TEMPORAMAIL_KEY}\` };
  const inbox = await (await request.post('${API_BASE_URL}/api/v1/inbox', { headers, data: {} })).json();

  await page.goto('https://your-app.com/signup');
  await page.fill('input[type="email"]', inbox.address);
  await page.click('button[type="submit"]');

  // Wait for verification email & read extracted OTP automatically
  await expect.poll(async () => {
    const res = await request.get(\`${API_BASE_URL}/api/v1/inbox/\${encodeURIComponent(inbox.address)}/messages\`, { headers });
    return (await res.json()).messages.length;
  }).toBeGreaterThan(0);
});`,
  },
};

export default function DevelopersPage() {
  const [tab, setTab] = useState<LangTab>('curl');
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    await navigator.clipboard.writeText(SNIPPETS[tab].code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="bg-[#f5f6f8] pb-16">
      {/* Dark Charcoal v2 Hero Band */}
      <section className="w-full bg-[#222429] px-4 pt-8 pb-11 text-white sm:px-6">
        <div className="mx-auto max-w-[960px] space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#32343a] px-3.5 py-1 font-mono text-xs font-semibold text-[#00c497]">
            <Code2 className="h-3.5 w-3.5" />
            TemporaMail REST &amp; SSE API
          </div>
          <h1 className="font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Automate email &amp; OTP testing in{' '}
            <span className="text-[#00c497]">5 lines of code.</span>
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#9aa0ac]">
            Generate disposable inboxes via API, receive structured JSON with pre-extracted{' '}
            <code className="rounded bg-[#32343a] px-1.5 py-0.5 font-mono text-xs text-[#00c497]">
              otp
            </code>{' '}
            and{' '}
            <code className="rounded bg-[#32343a] px-1.5 py-0.5 font-mono text-xs text-[#00c497]">
              links
            </code>
            , and stream arrivals over SSE. Free accounts include 500 API requests/day.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/dashboard/api-keys"
              className="inline-flex items-center gap-2 rounded-full bg-[#00c497] px-5 py-2.5 font-mono text-xs font-bold text-[#18191d] transition hover:bg-[#00b087]"
            >
              <KeyRound className="h-4 w-4" />
              Get your API key
            </Link>
            <a
              href="https://globeverify.com"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 rounded-full bg-[#ffea00] px-5 py-2.5 font-mono text-xs font-bold text-[#18191d] transition hover:bg-[#f5e000]"
            >
              <Smartphone className="h-4 w-4" />
              Need SMS numbers too? GlobeVerify
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[960px] space-y-6 px-4 pt-8 sm:px-6">
        {/* Interactive Code Recipes */}
        <div className="overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#222429] px-4 py-3">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SNIPPETS) as LangTab[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-full px-3.5 py-1 font-mono text-xs font-bold transition ${
                    tab === key
                      ? 'bg-[#00c497] text-[#18191d]'
                      : 'text-zinc-300 hover:bg-[#32343a] hover:text-white'
                  }`}
                >
                  {SNIPPETS[key].label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => void copyCode()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#32343a] px-3.5 py-1 font-mono text-xs font-semibold text-zinc-200 transition hover:bg-[#3f424a]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#00c497]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? 'Copied!' : 'Copy snippet'}
            </button>
          </div>
          <pre className="overflow-x-auto bg-[#1b1d22] p-6 font-mono text-xs leading-relaxed text-[#d1fae5]">
            {SNIPPETS[tab].code}
          </pre>
        </div>

        {/* Endpoint Summary */}
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              method: 'POST',
              path: '/api/v1/inbox',
              desc: 'Allocate a new temporary address (scope: inbox:create)',
            },
            {
              method: 'GET',
              path: '/api/v1/inbox/:address/messages',
              desc: 'List messages with hasOtp flags (scope: messages:read)',
            },
            {
              method: 'GET',
              path: '/api/v1/inbox/:address/messages/:id',
              desc: 'Full sanitized HTML, text, otp, links & attachments',
            },
            {
              method: 'GET',
              path: '/api/v1/inbox/:address/stream',
              desc: 'Server-Sent Events (SSE) real-time push stream',
            },
          ].map((ep) => (
            <div
              key={ep.path}
              className="rounded-xl border border-[#e7eaef] bg-white p-5 shadow-xs"
            >
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="rounded-full bg-[#222429] px-2.5 py-0.5 font-bold text-[#00c497]">
                  {ep.method}
                </span>
                <span className="truncate font-semibold text-[#222429]">{ep.path}</span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#6b7280]">
                <Terminal className="h-3.5 w-3.5 shrink-0 text-[#00c497]" />
                {ep.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
