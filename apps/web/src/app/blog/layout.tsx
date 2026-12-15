import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Career Advice Blog | Job Search Tips & Interview Guides',
  description:
    'Expert career advice, industry insights, interview tips, and resume guides. Stay ahead in your job search with OpenHire Blog.',
  openGraph: {
    title: 'Career Advice & Insights — OpenHire Blog',
    description: 'Expert career advice, industry insights, and job search tips.',
    url: 'https://example.com/blog',
    type: 'website',
  },
  alternates: {
    canonical: 'https://example.com/blog',
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
