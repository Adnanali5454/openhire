import type { Metadata } from 'next';
import { jsonLd } from '@/lib/json-ld';
import BlogPostClient from './_client';

// Server-side: prefer BACKEND_URL (Railway runtime) over NEXT_PUBLIC_API_URL (build-time)
const _rawBackend = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const _backendBase = (/^https?:\/\//i.test(_rawBackend) ? _rawBackend : `https://${_rawBackend}`).replace(/\/+$/, '');
const API_URL = _backendBase.endsWith('/api/v1') ? _backendBase : `${_backendBase}/api/v1`;

interface BlogMeta {
  title: string;
  slug: string;
  excerpt: string;
  author?: { name?: string } | null;
  coverImage?: string;
  publishedAt?: string;
  updatedAt?: string;
}

async function fetchPost(slug: string): Promise<BlogMeta | null> {
  try {
    const res = await fetch(`${API_URL}/content/blog/${slug}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data || data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPost(slug);
  if (!post) return { title: 'Post Not Found' };

  return {
    title: post.title,
    description: post.excerpt,
    authors: [{ name: post.author?.name || 'OpenHire' }],
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      images: post.coverImage ? [{ url: post.coverImage }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
    },
    alternates: {
      canonical: `https://example.com/blog/${slug}`,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await fetchPost(slug);

  const blogSchema = post
    ? {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        datePublished: post.publishedAt || undefined,
        dateModified: post.updatedAt || post.publishedAt || undefined,
        author: { '@type': 'Organization', name: 'OpenHire' },
        publisher: {
          '@type': 'Organization',
          name: 'OpenHire',
          logo: {
            '@type': 'ImageObject',
            url: 'https://example.com/logo.png',
          },
        },
        description: post.excerpt,
        image: post.coverImage || undefined,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `https://example.com/blog/${slug}`,
        },
      }
    : null;

  return (
    <>
      {blogSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(blogSchema) }}
        />
      )}
      <BlogPostClient slug={slug} />
    </>
  );
}
