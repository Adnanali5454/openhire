'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { ErrorBoundary } from '@/components/common/error-boundary';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 10,
    },
  },
});

const PORTAL_ROUTES = [
  // Job Seeker dashboard
  '/dashboard',
  '/applications',
  '/interviews',
  '/profile',
  '/resume',
  '/courses',
  '/offers',
  '/messages',
  '/analytics',
  '/settings',
  '/counseling',
  '/discover',
  // Recruiter panel
  '/recruiter',
  // Counselor panel
  '/counselor',
  // NOTE: /jobs intentionally excluded — it is a public-facing page with Navbar
];

// Routes where the global Navbar + Footer are suppressed entirely.
// The homepage manages its own nav/footer inline. Auth pages have their own layout.
const SUPPRESS_SHELL_ROUTES = ['/', '/sign-in', '/sign-up', '/forgot-password', '/reset-password', '/verify-email', '/admin-login', '/auth/callback'];

function isPortalRoute(pathname: string): boolean {
  return PORTAL_ROUTES.some(route => pathname === route || pathname.startsWith(route + '/'));
}

function isSuppressedShellRoute(pathname: string): boolean {
  return SUPPRESS_SHELL_ROUTES.includes(pathname);
}

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { initialize } = useAuth();
  const pathname = usePathname();
  const isPortal = isPortalRoute(pathname);
  const suppressShell = isSuppressedShellRoute(pathname);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <>
      {!isPortal && !suppressShell && <Navbar />}
      {isPortal ? children : <main className={!isPortal && !suppressShell ? 'pt-20' : ''}>{children}</main>}
      {!isPortal && !suppressShell && <Footer />}
      <Toaster position="top-right" />
    </>
  );
}

export function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <LayoutContent>{children}</LayoutContent>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
