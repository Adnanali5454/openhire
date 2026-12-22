import type { Metadata } from 'next';
import { jsonLd } from '@/lib/json-ld';
import JobDetailClient from './_client';

// Server-side: prefer BACKEND_URL (Railway runtime) over NEXT_PUBLIC_API_URL (build-time)
const _rawBackend = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const _backendBase = (/^https?:\/\//i.test(_rawBackend) ? _rawBackend : `https://${_rawBackend}`).replace(/\/+$/, '');
const API_URL = _backendBase.endsWith('/api/v1') ? _backendBase : `${_backendBase}/api/v1`;

interface JobMeta {
  title: string;
  description: string;
  company: { name: string; logo?: string };
  locationType: string;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType?: string;
  createdAt?: string;
  publishedAt?: string;
  deadline?: string;
  expiresAt?: string;
  validThrough?: string;
}

async function fetchJob(slug: string): Promise<JobMeta | null> {
  try {
    const res = await fetch(`${API_URL}/jobs/${slug}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data || data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const job = await fetchJob(slug);
  if (!job) return { title: 'Job Not Found' };

  const salary =
    job.salaryMin && job.salaryMax
      ? ` · $${Math.round(job.salaryMin / 1000)}k–$${Math.round(job.salaryMax / 1000)}k`
      : '';

  const companyName = job.company?.name ?? 'Company';
  const description = `${job.title} at ${companyName} — ${job.locationType}${salary}. Apply now on OpenHire.`;

  return {
    title: `${job.title} at ${companyName}`,
    description,
    openGraph: {
      title: `${job.title} at ${companyName}`,
      description,
      images: job.company?.logo ? [{ url: job.company.logo }] : [],
    },
    twitter: {
      card: 'summary',
      title: `${job.title} at ${companyName}`,
      description,
    },
    alternates: {
      canonical: `https://example.com/jobs/${slug}`,
    },
  };
}

export default async function JobDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = await fetchJob(slug);

  const jobSchema = job
    ? {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: job.title,
        description: job.description,
        datePosted: job.publishedAt || job.createdAt || undefined,
        validThrough: job.validThrough || job.deadline || job.expiresAt || undefined,
        employmentType: job.jobType || undefined,
        hiringOrganization: {
          '@type': 'Organization',
          name: job.company?.name ?? 'Company',
          logo: job.company?.logo ?? undefined,
        },
        jobLocation: {
          '@type': 'Place',
          address: job.location || (job.locationType === 'Remote' ? 'Remote' : undefined),
        },
        jobLocationType: job.locationType === 'Remote' ? 'TELECOMMUTE' : undefined,
        baseSalary: job.salaryMin
          ? {
              '@type': 'MonetaryAmount',
              currency: 'USD',
              value: {
                '@type': 'QuantitativeValue',
                minValue: job.salaryMin,
                maxValue: job.salaryMax,
                unitText: 'YEAR',
              },
            }
          : undefined,
      }
    : null;

  return (
    <>
      {jobSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(jobSchema) }}
        />
      )}
      <JobDetailClient slug={slug} />
    </>
  );
}
