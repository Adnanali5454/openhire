import type { Metadata } from 'next';
import { ClientLayout } from './client-layout';
import { GoogleAnalytics } from '@/components/analytics/google-analytics';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com'),
  title: {
    default: 'OpenHire — AI-Powered Recruitment & Job Search Platform',
    template: '%s | OpenHire',
  },
  description:
    'OpenHire is an AI recruitment platform that connects top talent with leading companies. AI-powered resume optimization, smart job matching, career counseling, and ATS-friendly tools to accelerate your job search.',
  keywords: [
    'jobs',
    'recruitment',
    'career',
    'hiring',
    'job search',
    'resume',
    'AI recruitment',
    'hospitality jobs',
    'job seekers',
  ],
  authors: [{ name: 'OpenHire' }],
  creator: 'OpenHire',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://example.com',
    siteName: 'OpenHire',
    title: 'OpenHire — AI-Powered Recruitment & Job Search Platform',
    description:
      'AI recruitment platform with smart job matching, resume optimization, and career counseling. Connect with top employers today.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'OpenHire — AI-Powered Recruitment Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OpenHire — AI-Powered Recruitment & Job Search Platform',
    description:
      'AI recruitment platform with smart job matching, resume optimization, and career counseling.',
    images: ['/og-image.png'],
    creator: '@openhire',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  alternates: {
    canonical: 'https://example.com',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&family=Manrope:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body style={{ backgroundColor: 'var(--background)', color: 'var(--on-surface)' }}>
        {/* Google Analytics 4 — measurement ID read at runtime; disabled when unset */}
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'OpenHire',
              url: 'https://example.com',
              logo: 'https://example.com/logo.svg',
              sameAs: [
                'https://twitter.com/openhire',
                'https://linkedin.com/company/openhire',
              ],
              contactPoint: {
                '@type': 'ContactPoint',
                contactType: 'customer support',
                url: 'https://example.com/contact',
              },
            }),
          }}
        />
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
