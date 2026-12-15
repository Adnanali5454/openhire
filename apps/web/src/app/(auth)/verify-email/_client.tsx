'use client';


import React, { useState, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import Link from 'next/link';
import { Loader2, ShieldCheck } from 'lucide-react';

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const handleVerify = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) { toast.error('Please enter all 6 digits'); return; }
    try {
      setIsLoading(true);
      await api.post('/auth/verify-email', { email, code: otpCode });
      toast.success('Email verified successfully!');
      const role = useAuthStore.getState().user?.role;
      const roleRoutes: Record<string, string> = {
        JOB_SEEKER: '/dashboard',
        RECRUITER: '/recruiter/dashboard',
        CAREER_COUNSELOR: '/counselor/dashboard',
        ADMIN: '/dashboard',
      };
      router.push(roleRoutes[role || ''] || '/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      setIsResending(true);
      await api.post('/auth/resend-otp', { email });
      toast.success('Code resent to your email');
      setResendCooldown(60);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Failed to resend code');
    } finally {
      setIsResending(false);
    }
  };

  const cardStyle = { backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' };

  if (!email) {
    return (
      <div className="rounded-2xl border p-8 text-center" style={cardStyle}>
        <h2 className="text-xl font-bold text-white font-headline mb-2">Invalid Request</h2>
        <p className="text-slate-400 text-sm mb-6">Email address not found. Please sign up again.</p>
        <Link href="/sign-up">
          <button className="w-full py-2.5 rounded-xl text-sm font-bold" style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}>
            Back to Sign Up
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border p-8" style={cardStyle}>
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'rgba(0,229,255,0.1)' }}>
          <ShieldCheck size={24} style={{ color: '#00E5FF' }} />
        </div>
        <h1 className="text-2xl font-bold text-white font-headline">Verify Your Email</h1>
        <p className="text-slate-400 mt-1 text-sm">
          We&apos;ve sent a 6-digit code to <span className="text-slate-200 font-medium">{email}</span>
        </p>
      </div>

      {/* OTP inputs */}
      <div className="flex gap-2 justify-center mb-6">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => { inputRefs.current[index] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className="w-11 h-12 text-center text-xl font-bold rounded-xl outline-none transition text-white"
            style={{
              backgroundColor: '#262a31',
              border: digit ? '1px solid rgba(0,229,255,0.5)' : '1px solid rgba(255,255,255,0.08)',
            }}
          />
        ))}
      </div>

      <button
        onClick={handleVerify}
        disabled={isLoading || otp.some((d) => !d)}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50 mb-4"
        style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
      >
        {isLoading ? <><Loader2 size={16} className="animate-spin" /> Verifying…</> : 'Verify Email'}
      </button>

      <p className="text-center text-sm text-slate-500">
        Didn&apos;t receive the code?{' '}
        <button
          onClick={handleResend}
          disabled={isResending || resendCooldown > 0}
          className="font-medium hover:underline disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ color: '#00E5FF' }}
        >
          {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend'}
        </button>
      </p>
    </div>
  );
}
