'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Calendar, Search, Tag, X } from 'lucide-react';
import type { BlogSummary } from '@/lib/blog';

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

interface BlogListClientProps {
  readonly posts: readonly BlogSummary[];
}

export function BlogListClient({ posts }: BlogListClientProps) {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      for (const t of p.tags) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeTag && !post.tags.includes(activeTag)) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, query, activeTag]);

  return (
    <div className="space-y-6">
      {/* Search + Tag Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#e7eaef] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-[#dce0e8] bg-[#f8f9fb] px-4 py-2 focus-within:border-[#00c497] focus-within:bg-white">
          <Search className="h-4 w-4 text-[#8e94a0]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides, OTP tips, API docs..."
            className="w-full bg-transparent text-xs text-[#222429] placeholder:text-[#8e94a0] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[#8e94a0] hover:text-[#222429]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <span className="shrink-0 font-mono text-[11px] text-[#6b7280]">
          {filtered.length} {filtered.length === 1 ? 'article' : 'articles'}
        </span>
      </div>

      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTag(null)}
            className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition ${
              activeTag === null
                ? 'bg-[#222429] text-[#00c497]'
                : 'border border-[#e7eaef] bg-white text-[#4b5563] hover:border-[#00c497]'
            }`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition ${
                activeTag === tag
                  ? 'bg-[#222429] text-[#00c497]'
                  : 'border border-[#e7eaef] bg-white text-[#4b5563] hover:border-[#00c497]'
              }`}
            >
              <Tag className="h-2.5 w-2.5 text-[#00c497]" />
              {tag}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#e7eaef] bg-white p-12 text-center shadow-xs">
          <BookOpen className="mx-auto mb-3 h-9 w-9 text-[#c5cad3]" />
          <h2 className="font-mono text-base font-bold text-[#222429]">No matching articles</h2>
          <p className="mt-1.5 text-sm text-[#6b7280]">
            Try a different keyword or clear the selected tag filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {filtered.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#e7eaef] bg-white shadow-[0_6px_24px_-10px_rgba(17,24,39,0.08)] transition hover:-translate-y-0.5 hover:border-[#00c497]"
            >
              {post.coverImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#8e94a0]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-[#00c497]" />
                    {formatDate(post.publishedAt)}
                  </span>
                  <span>·</span>
                  <span>{post.author}</span>
                </div>

                <h2 className="mt-2.5 font-mono text-base font-bold text-[#222429] transition group-hover:text-[#00a67f]">
                  {post.title}
                </h2>

                {post.excerpt && (
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#6b7280]">
                    {post.excerpt}
                  </p>
                )}

                {post.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-[#f5f6f8] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#4b5563]"
                      >
                        <Tag className="h-2.5 w-2.5 text-[#00c497]" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 inline-flex items-center gap-1 font-mono text-xs font-bold text-[#00a67f]">
                  Read article
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
