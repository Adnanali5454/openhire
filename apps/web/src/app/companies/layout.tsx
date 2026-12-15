import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Top Companies Hiring — Explore Employers on OpenHire',
  description:
    'Discover top companies that are actively hiring. Learn about company culture, benefits, and open positions. Apply directly to companies you love.',
  openGraph: {
    title: 'Top Companies Hiring — OpenHire',
    description: 'Discover top companies that are actively hiring.',
    url: 'https://example.com/companies',
  },
  alternates: {
    canonical: 'https://example.com/companies',
  },
};

export default function CompaniesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
