import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with the OpenHire team. We are here to help with questions about jobs, recruitment, partnerships, or anything else.',
  openGraph: {
    title: 'Contact OpenHire',
    description: 'Get in touch — we are here to help.',
    url: 'https://example.com/contact',
  },
  alternates: {
    canonical: 'https://example.com/contact',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
