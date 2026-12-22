import type { Metadata } from 'next';
import CompanyDetailClient from './_client';

// Server-side: prefer BACKEND_URL (Railway runtime) over NEXT_PUBLIC_API_URL (build-time)
const _rawBackend = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const _backendBase = (/^https?:\/\//i.test(_rawBackend) ? _rawBackend : `https://${_rawBackend}`).replace(/\/+$/, '');
const API_URL = _backendBase.endsWith('/api/v1') ? _backendBase : `${_backendBase}/api/v1`;

interface CompanyMeta {
  name: string;
  tagline?: string;
  description?: string;
  logo?: string;
  industry?: string;
  location?: string;
}

async function fetchCompany(slug: string): Promise<CompanyMeta | null> {
  try {
    const res = await fetch(`${API_URL}/companies/${slug}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data || data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const company = await fetchCompany(slug);
  if (!company) return { title: 'Company Not Found' };

  const description =
    company.tagline ||
    company.description?.slice(0, 160) ||
    `View open jobs at ${company.name} on OpenHire.`;

  return {
    title: `${company.name}${company.industry ? ` — ${company.industry}` : ''}`,
    description,
    openGraph: {
      title: company.name,
      description,
      images: company.logo ? [{ url: company.logo }] : [],
    },
    alternates: {
      canonical: `https://example.com/companies/${slug}`,
    },
  };
}

export default async function CompanyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CompanyDetailClient slug={slug} />;
}
