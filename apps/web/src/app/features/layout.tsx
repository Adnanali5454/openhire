import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'AI Recruitment Features | Resume Builder, Job Matching & ATS',
  description:
    'Explore everything OpenHire offers — AI resume optimization, smart job matching, candidate screening, career counseling, interview prep, and more.',
  alternates: {
    canonical: 'https://example.com/features',
  },
};

export default function FeaturesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
