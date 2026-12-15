'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/types';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { PortalShell } from '@/components/layout/portal-shell';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, user, isLoading } = useAuth();
  // Track whether we've ever been authenticated in this session
  // Prevents redirect during the initialize() loading window after login
  const wasAuthenticated = useRef(false);
  if (isAuthenticated) wasAuthenticated.current = true;

  useEffect(() => {
    // Only redirect when loading is complete AND we were never authenticated
    // This prevents kicking the user out during the brief isLoading:true window
    // that initialize() creates after a successful login + router.push
    if (!isLoading && !isAuthenticated && !wasAuthenticated.current) {
      router.push('/sign-in');
      return;
    }
    // If authenticated but wrong role, redirect to their own dashboard
    if (!isLoading && isAuthenticated && user?.role !== UserRole.JOB_SEEKER) {
      if (user?.role === UserRole.RECRUITER) {
        router.push('/recruiter/dashboard');
      } else if (user?.role === UserRole.CAREER_COUNSELOR) {
        router.push('/counselor/dashboard');
      } else {
        router.push('/sign-in');
      }
    }
  }, [isAuthenticated, user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Support both flat (User type) and nested (API response) profile shapes
  const firstName = user?.firstName ?? (user as any)?.profile?.firstName ?? '';
  const lastName = user?.lastName ?? (user as any)?.profile?.lastName ?? '';
  const userInitials = `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase() || 'U';

  return (
    <PortalShell
      role="seeker"
      userName={firstName || lastName ? `${firstName} ${lastName}`.trim() : user?.email ?? 'User'}
      userInitials={userInitials}
      userRole="Job Seeker"
    >
      {children}
    </PortalShell>
  );
}
