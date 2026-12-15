import type { Metadata } from 'next';
import React from 'react';
import { Toaster } from 'sonner';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'OpenHire Admin',
    template: '%s | OpenHire Admin',
  },
  description: 'OpenHire admin dashboard — manage jobs, users, applications, and platform settings.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <Providers>{children}</Providers>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
