'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { PortalShell } from '@/components/layout/portal-shell';

export default function RecruiterLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();
  const wasAuthenticated = useRef(false);
  if (isAuthenticated) wasAuthenticated.current = true;

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !wasAuthenticated.current) {
      router.push('/sign-in');
      return;
    }
    if (!isLoading && isAuthenticated && user?.role !== 'RECRUITER') {
      router.push('/sign-in');
    }
  }, [user, isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'RECRUITER') {
    return null;
  }

  // Support both flat and nested profile shapes
  const firstName = user?.firstName ?? (user as any)?.profile?.firstName ?? '';
  const lastName = user?.lastName ?? (user as any)?.profile?.lastName ?? '';
  const userInitials = `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase() || 'SR';

  return (
    <PortalShell
      role="recruiter"
      userName={firstName || lastName ? `${firstName} ${lastName}`.trim() : user?.email ?? 'Recruiter'}
      userInitials={userInitials}
      userRole="Recruiter"
    >
      {children}
    </PortalShell>
  );
}
