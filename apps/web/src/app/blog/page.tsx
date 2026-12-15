'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ArrowRight, Calendar, Clock, Search, Mail, Loader2, CheckCircle } from 'lucide-react';
import { blogApi, api } from '@/lib/api';
import { toast } from 'sonner';

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  'Interview Tips': { bg: 'rgba(0,229,255,0.1)',    text: '#00E5FF' },
  'Resume':         { bg: 'rgba(16,185,129,0.1)',   text: '#6ee7b7' },
  'Career Growth':  { bg: 'rgba(209,188,255,0.1)', text: '#d1bcff' },
  'Salary':         { bg: 'rgba(245,158,11,0.1)',   text: '#fcd34d' },
  'Remote Work':    { bg: 'rgba(239,68,68,0.1)',    text: '#fca5a5' },
  'Personal Brand': { bg: 'rgba(112,0,255,0.15)',   text: '#d1bcff' },
};

function getCategoryColors(category: string) {
  return CATEGORY_COLORS[category] ?? { bg: 'rgba(0,229,255,0.1)', text: '#00E5FF' };
}

function PostCardSkeleton() {
  return (
    <div className="rounded-2xl border p-6 h-48 animate-pulse" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' }}>
      <div className="h-5 w-24 rounded-full mb-4" style={{ backgroundColor: '#262a31' }} />
      <div className="h-4 w-full rounded mb-2" style={{ backgroundColor: '#262a31' }} />
      <div className="h-4 w-3/4 rounded mb-4" style={{ backgroundColor: '#262a31' }} />
      <div className="h-3 w-full rounded mb-2" style={{ backgroundColor: '#262a31' }} />
      <div className="h-3 w-2/3 rounded" style={{ backgroundColor: '#262a31' }} />
    </div>
  );
}

function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const subscribeMutation = useMutation({
    mutationFn: () => api.post('/newsletter/subscribe', { email }),
    onSuccess: () => {
      setSubscribed(true);
      setEmail('');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Something went wrong. Please try again.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    subscribeMutation.mutate();
  };

  if (subscribed) {
    return (
      <div className="flex flex-col items-center gap-3 py-4">
        <CheckCircle className="w-10 h-10 text-green-400" />
        <p className="font-semibold text-white">You&apos;re on the list!</p>
        <p className="text-sm text-slate-400">We&apos;ll notify you when new articles drop.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm mx-auto">
      <p className="text-sm text-slate-400 mb-4 text-center">
        Be the first to know when we publish new career insights and tips.
      </p>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="email"
            required
            placeholder="your@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full rounded-xl py-2.5 pl-9 pr-3 text-sm outline-none"
            style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.1)', color: '#dfe2eb' }}
          />
        </div>
        <button
          type="submit"
          disabled={subscribeMutation.isPending || !email.trim()}
          className="px-4 py-2.5 rounded-xl text-sm font-bold font-label flex-shrink-0 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
        >
          {subscribeMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : 'Subscribe'}
        </button>
      </div>
    </form>
  );
}

export default function BlogPage() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['blog-posts', search],
    queryFn: () => blogApi.getPosts({ page: 1, limit: 18, search: search || undefined })
      .then(r => {
        const raw = (r.data as any)?.data ?? r.data;
        return Array.isArray(raw) ? raw : (raw?.posts ?? raw?.items ?? raw?.blogs ?? []);
      }),
    staleTime: 60_000,
  });

  const posts: any[] = data ?? [];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#10141a' }}>
      {/* Ambient */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none z-0" style={{ background: 'radial-gradient(ellipse, rgba(0,229,255,0.04) 0%, transparent 70%)', filter: 'blur(80px)' }} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        {/* Header */}
        <div className="mb-10">
          <div className="inline-block px-3 py-1 rounded-full text-xs font-bold font-label mb-4" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}>
            INSIGHTS & RESOURCES
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white font-headline mb-3">
            Career <span style={{ color: '#00E5FF' }}>Insights</span> & Tips
          </h1>
          <p className="text-slate-400">Articles to boost your job search and career growth.</p>
        </div>

        {/* Search */}
        <div className="relative mb-8 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="w-full rounded-xl py-2.5 pl-9 pr-4 text-sm outline-none"
            style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.07)', color: '#dfe2eb' }}
            placeholder="Search articles..."
            value={search}
            onChange={e => setSearchInput(e.target.value)}
          />
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <PostCardSkeleton key={i} />)}
          </div>
        ) : isError ? (
          <div className="text-center py-16">
            <p className="text-slate-500 text-sm">Failed to load articles. Please try again later.</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="py-16 max-w-lg mx-auto">
            {search ? (
              <div className="text-center">
                <p className="text-slate-400 font-semibold mb-1">No articles match your search.</p>
                <p className="text-slate-500 text-sm">Try a different keyword or browse all articles.</p>
              </div>
            ) : (
              <div className="rounded-2xl p-10 text-center" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.2)' }}>
                  <Mail size={20} style={{ color: '#00E5FF' }} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">No Articles Found</h3>
                <p className="text-slate-400 text-sm mb-6">No articles match your search. Try a different keyword or subscribe to get notified when new articles are published.</p>
                <NewsletterSignup />
              </div>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post: any) => {
              const category = post.category ?? post.tags?.[0] ?? 'Career';
              const colors = getCategoryColors(category);
              const slug = post.slug ?? post.id;
              const date = post.publishedAt ?? post.createdAt ?? '';
              const readTime = post.readTime ?? post.readingTime ?? `${Math.max(Math.ceil((post.content?.length ?? 500) / 1000), 3)} min read`;
              return (
                <Link key={post.id} href={`/blog/${slug}`}>
                  <div
                    className="rounded-2xl border p-6 h-full flex flex-col transition-all hover:border-white/15 cursor-pointer group"
                    style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' }}
                  >
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold font-label mb-4 self-start" style={{ backgroundColor: colors.bg, color: colors.text }}>
                      {category}
                    </span>

                    <h3 className="text-base font-bold text-white mb-2 font-headline group-hover:text-cyan-300 transition-colors leading-snug">
                      {post.title}
                    </h3>

                    <p className="text-slate-400 text-sm mb-4 flex-1 leading-relaxed line-clamp-3">
                      {post.excerpt ?? post.summary ?? post.description ?? ''}
                    </p>

                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        {date && <span className="flex items-center gap-1"><Calendar size={11} /> {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                        <span className="flex items-center gap-1"><Clock size={11} /> {readTime}</span>
                      </div>
                      <ArrowRight size={15} className="text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
