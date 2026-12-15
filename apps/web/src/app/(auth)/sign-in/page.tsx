'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/lib/api';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { OpenHireLogo } from '@/components/ui/logo';

// NEXT_PUBLIC_ADMIN_URL must be set in Railway to the admin service URL.
// e.g. https://openhire-admin.up.railway.app
// Falls back to /admin-login so the user gets a clear error rather than a 404.
const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL || '/admin-login';

const roleRoutes: Record<string, string> = {
  JOB_SEEKER: '/dashboard',
  RECRUITER: '/recruiter/dashboard',
  CAREER_COUNSELOR: '/counselor/dashboard',
  // ADMIN is handled separately — redirects to the standalone admin app
};

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [providers, setProviders] = useState({ google: false, linkedin: false });
  const [twoFa, setTwoFa] = useState<{ tempToken: string } | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const setTokens = useAuthStore((s) => s.setTokens);
  const setUser = useAuthStore((s) => s.setUser);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  // Show OAuth error messages from redirect params
  useEffect(() => {
    const error = searchParams.get('error');
    if (error === 'google_not_configured') {
      toast.error('Google Sign-In is not configured yet. Please use email/password.');
    } else if (error === 'linkedin_not_configured') {
      toast.error('LinkedIn Sign-In is not configured yet. Please use email/password.');
    } else if (error === 'oauth_failed') {
      toast.error('Sign-in failed. Please try again or use email/password.');
    } else if (error === 'no_email') {
      toast.error('Could not retrieve your email. Please use email/password.');
    } else if (error === 'linkedin_failed') {
      toast.error('LinkedIn sign-in failed. Please try again.');
    }
  }, [searchParams]);

  // Fetch which OAuth providers are configured
  useEffect(() => {
    authApi.getProviders()
      .then((res) => setProviders((res.data as any).data))
      .catch(() => {});
  }, []);

  const redirectAfterLogin = (role: string) => {
    if (role === 'ADMIN') { window.location.href = ADMIN_URL; return; }
    const redirectTo = searchParams.get('redirect');
    const safePath = redirectTo && redirectTo.startsWith('/') ? redirectTo : null;
    // Hard navigation prevents initialize() race condition with soft-nav
    window.location.href = safePath || roleRoutes[role] || '/dashboard';
  };

  const finishLogin = (user: any, tokens: any) => {
    setTokens(tokens.accessToken, tokens.refreshToken);
    if (user) setUser(user);
    toast.success('Welcome back!');
    redirectAfterLogin(user?.role);
  };

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      const res = await authApi.login(data.email, data.password);
      const payload = (res.data as any).data;
      if (payload?.requiresTwoFactor) {
        setTwoFa({ tempToken: payload.tempToken });
        setIsLoading(false);
        return;
      }
      finishLogin(payload.user, payload.tokens);
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Login failed');
      setIsLoading(false);
    }
  };

  const onVerify2fa = async () => {
    if (!twoFa || otpCode.trim().length < 6) { toast.error('Enter the 6-digit code from your authenticator app.'); return; }
    try {
      setIsLoading(true);
      const res = await authApi.verifyTwoFactorLogin(twoFa.tempToken, otpCode.trim());
      const payload = (res.data as any).data;
      finishLogin(payload.user, payload.tokens);
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Invalid code. Please try again.');
      setIsLoading(false);
    }
  };

  if (twoFa) {
    return (
      <div className="rounded-2xl border p-8" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' }}>
        <div className="text-center mb-8">
          <OpenHireLogo height={36} />
          <h1 className="text-2xl font-bold text-white font-headline mt-6">Two-factor authentication</h1>
          <p className="text-slate-400 mt-1 text-sm">Enter the 6-digit code from your authenticator app.</p>
        </div>
        <input
          inputMode="numeric"
          autoFocus
          maxLength={6}
          value={otpCode}
          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
          onKeyDown={(e) => { if (e.key === 'Enter') onVerify2fa(); }}
          placeholder="123456"
          className="w-full text-center tracking-[0.5em] text-lg rounded-xl px-4 py-3 text-white placeholder-slate-600 outline-none"
          style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' }}
        />
        <button
          onClick={onVerify2fa}
          disabled={isLoading}
          className="w-full mt-5 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
        >
          {isLoading ? <><Loader2 size={16} className="animate-spin" /> Verifying…</> : 'Verify & sign in'}
        </button>
        <button onClick={() => { setTwoFa(null); setOtpCode(''); }} className="w-full mt-3 text-xs text-slate-400 hover:text-white">
          ← Back to sign in
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border p-8" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' }}>
      {/* Logo */}
      <div className="text-center mb-8">
        <Link href="/" className="inline-block mb-6">
          <OpenHireLogo height={36} />
        </Link>
        <h1 className="text-2xl font-bold text-white font-headline">Welcome back</h1>
        <p className="text-slate-400 mt-1 text-sm">Sign in to your account</p>
      </div>

      {/* Social sign-in — only shown when configured */}
      {(providers.google || providers.linkedin) && (
        <>
          <div className="space-y-2.5 mb-6">
            {providers.google && (
              <a
                href="/api/v1/auth/google"
                className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl text-sm font-medium border transition hover:opacity-90"
                style={{ backgroundColor: '#262a31', borderColor: 'rgba(255,255,255,0.1)', color: '#e2e8f0' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </a>
            )}
            {providers.linkedin && (
              <a
                href="/api/v1/linkedin/auth"
                className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl text-sm font-medium border transition hover:opacity-90"
                style={{ backgroundColor: '#262a31', borderColor: 'rgba(255,255,255,0.1)', color: '#e2e8f0' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                Continue with LinkedIn
              </a>
            )}
          </div>

          <div className="relative flex items-center gap-3 mb-6">
            <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }} />
            <span className="text-xs text-slate-500">or sign in with email</span>
            <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }} />
          </div>
        </>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5 font-label">Email Address</label>
          <input
            type="email"
            placeholder="you@example.com"
            {...register('email')}
            disabled={isLoading}
            className="w-full rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:ring-1 disabled:opacity-50"
            style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)', ['--tw-ring-color' as any]: '#00E5FF' }}
          />
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-sm font-medium text-slate-300 font-label">Password</label>
            <Link href="/forgot-password" className="text-xs hover:underline" style={{ color: '#00E5FF' }}>Forgot?</Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              {...register('password')}
              disabled={isLoading}
              className="w-full rounded-xl px-4 py-2.5 pr-10 text-sm text-white placeholder-slate-500 outline-none transition disabled:opacity-50"
              style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' }}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
        </div>

        <div className="flex items-center gap-2">
          <input
            id="rememberMe"
            type="checkbox"
            className="w-4 h-4 rounded accent-cyan-400"
            {...register('rememberMe')}
          />
          <label htmlFor="rememberMe" className="text-sm text-slate-400 cursor-pointer font-label">Remember me</label>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
        >
          {isLoading ? <><Loader2 size={16} className="animate-spin" /> Signing in…</> : 'Sign In'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Don&apos;t have an account?{' '}
        <Link href="/sign-up" className="font-semibold hover:underline" style={{ color: '#00E5FF' }}>Create one</Link>
      </p>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={
      <div className="rounded-2xl border p-8" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' }}>
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      </div>
    }>
      <SignInContent />
    </Suspense>
  );
}
