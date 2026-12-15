'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { Calendar, Clock, ArrowLeft, Tag } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: { name: string; avatar?: string };
  coverImage?: string;
  publishedAt: string;
  readingTime: number;
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['blog-post', params.slug],
    queryFn: async () => {
      const res = await api.get(`/content/blog/${params.slug}`);
      const raw = (res.data as any)?.data ?? res.data;
      return raw as BlogPost;
    },
  });

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#10141a' }}>
      <LoadingSpinner />
    </div>
  );

  if (isError || !post) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#10141a' }}>
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-2">{isError ? 'Failed to load post' : 'Post not found'}</h2>
        <p className="text-sm text-slate-400 mb-4">{isError ? 'Please check your connection and try again.' : 'This article may have been moved or removed.'}</p>
        <Link href="/blog" className="text-sm" style={{ color: '#00E5FF' }}>← Back to Blog</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#10141a' }}>
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none" style={{ background: 'radial-gradient(ellipse, rgba(0,229,255,0.04) 0%, transparent 70%)', filter: 'blur(80px)' }} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 relative z-10">
        {/* Back */}
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-8 transition-colors">
          <ArrowLeft size={15} /> Back to Blog
        </Link>

        {/* Category */}
        <div className="flex items-center gap-3 mb-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-label" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}>
            <Tag size={10} /> {post.category}
          </span>
          <span className="text-slate-500 text-xs">{formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true })}</span>
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-white font-headline mb-6 leading-tight">{post.title}</h1>

        {/* Meta */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
              {post.author.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{post.author.name}</p>
              <p className="text-xs text-slate-500">Author</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Clock size={13} /> {post.readingTime} min read
          </div>
        </div>

        {/* Cover image */}
        {post.coverImage && (
          <div className="w-full h-64 rounded-2xl overflow-hidden mb-8" style={{ backgroundColor: '#1c2026' }}>
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover opacity-80" />
          </div>
        )}

        {/* Content */}
        <article className="text-slate-300 leading-relaxed text-base whitespace-pre-line" style={{ lineHeight: '1.9' }}>
          {post.content}
        </article>
      </div>
    </div>
  );
}
