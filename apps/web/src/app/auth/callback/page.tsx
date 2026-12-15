'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/lib/api';
import { Loader2 } from 'lucide-react';

function CallbackHandler() {
  const router = useRouter();
  const params = useSearchParams();
  const { setTokens } = useAuthStore();

  useEffect(() => {
    const code = params.get('code');
    const error = params.get('error');

    if (error) {
      router.replace(`/sign-in?error=${error}`);
      return;
    }

    if (!code) {
      router.replace('/sign-in?error=missing_code');
      return;
    }

    const finish = async () => {
      try {
        // Exchange one-time code for tokens — never exposed in URL
        const res = await authApi.exchangeOAuthCode(code);
        const { accessToken, refreshToken, role } = (res.data as any).data;

        setTokens(accessToken, refreshToken);

        // Hydrate user object in store
        try {
          const meRes = await authApi.me();
          const userData = (meRes.data as any).data;
          useAuthStore.getState().setUser(userData);
        } catch {
          // Non-fatal — initialize() will fetch on next page load
        }

        const roleRoutes: Record<string, string> = {
          JOB_SEEKER: '/dashboard',
          RECRUITER: '/recruiter/dashboard',
          CAREER_COUNSELOR: '/counselor/dashboard',
          ADMIN: '/admin/dashboard',
        };
        const destination = role ? (roleRoutes[role] || '/dashboard') : '/dashboard';
        router.replace(destination);
      } catch {
        router.replace('/sign-in?error=oauth_exchange_failed');
      }
    };

    finish();
  }, [params, router, setTokens]);

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: '#10141a' }}
    >
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" style={{ color: '#00E5FF' }} />
        <p className="text-slate-400 text-sm">Signing you in…</p>
      </div>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#10141a' }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#00E5FF' }} />
      </div>
    }>
      <CallbackHandler />
    </Suspense>
  );
}
