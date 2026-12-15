import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Browse Jobs — Remote, Full-Time & Contract Positions',
  description:
    'Explore thousands of job opportunities across industries. Filter by location, salary, job type, and experience level. Find your perfect role today.',
  openGraph: {
    title: 'Browse Jobs — OpenHire',
    description: 'Explore thousands of job opportunities. Find your perfect role today.',
    url: 'https://example.com/jobs',
  },
  alternates: {
    canonical: 'https://example.com/jobs',
  },
};

export default function JobsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
