import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Pricing Plans — AI Recruitment for Job Seekers & Recruiters',
  description:
    'Simple, transparent pricing for job seekers and recruiters. Start for free and upgrade as you grow. AI-powered features included.',
  openGraph: {
    title: 'Pricing Plans — OpenHire',
    description: 'Simple, transparent pricing for job seekers and recruiters.',
    url: 'https://example.com/pricing',
  },
  alternates: {
    canonical: 'https://example.com/pricing',
  },
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Can I switch plans at any time?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Upgrade or downgrade at any time. Changes take effect immediately and are prorated.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is there a free trial for paid plans?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Job seeker Pro includes a 7-day free trial. Recruiter plans can request a 14-day demo.',
      },
    },
    {
      '@type': 'Question',
      name: 'What payment methods do you accept?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'We accept all major credit cards, debit cards, and PayPal via Stripe.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does the AI matching work?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Our AI analyzes your profile, skills, experience, and preferences to surface the best-fit jobs or candidates — updated in real time.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do you offer refunds?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. We offer a 14-day money-back guarantee for all paid plans, no questions asked.',
      },
    },
  ],
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {children}
    </>
  );
}
