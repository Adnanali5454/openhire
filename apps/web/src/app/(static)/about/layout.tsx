import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about OpenHire — our mission to democratize hiring and help people find careers they love. Meet the team behind the platform.',
  openGraph: {
    title: 'About OpenHire',
    description: 'Our mission to democratize hiring and help people find careers they love.',
    url: 'https://example.com/about',
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
