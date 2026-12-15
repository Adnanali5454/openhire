'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { Loader2, Mail, CheckCircle2 } from 'lucide-react';

const schema = z.object({ email: z.string().email('Invalid email address') });
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      setIsLoading(true);
      await api.post('/auth/forgot-password', { email: data.email });
      setSubmitted(true);
      setSubmittedEmail(data.email);
      toast.success('Password reset link sent!');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Failed to send reset link');
    } finally {
      setIsLoading(false);
    }
  };

  const cardStyle = { backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' };

  if (submitted) {
    return (
      <div className="rounded-2xl border p-8 text-center" style={cardStyle}>
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'rgba(0,229,255,0.1)' }}>
          <CheckCircle2 size={32} style={{ color: '#00E5FF' }} />
        </div>
        <h2 className="text-xl font-bold text-white font-headline mb-2">Check Your Email</h2>
        <p className="text-slate-400 text-sm mb-6">
          We&apos;ve sent a reset code to <span className="text-slate-200 font-medium">{submittedEmail}</span>. The code expires in 15 minutes.
        </p>
        <div className="rounded-xl p-4 mb-6 text-sm text-slate-400" style={{ backgroundColor: 'rgba(0,229,255,0.05)', border: '1px solid rgba(0,229,255,0.1)' }}>
          Didn&apos;t receive it? Check your spam folder or{' '}
          <button onClick={() => setSubmitted(false)} className="hover:underline font-medium" style={{ color: '#00E5FF' }}>try again</button>.
        </div>
        <Link href="/sign-in">
          <button className="w-full py-2.5 rounded-xl text-sm font-semibold border text-slate-300 hover:border-white/20 transition-colors" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
            Back to Sign In
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border p-8" style={cardStyle}>
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'rgba(0,229,255,0.1)' }}>
          <Mail size={24} style={{ color: '#00E5FF' }} />
        </div>
        <h1 className="text-2xl font-bold text-white font-headline">Reset Your Password</h1>
        <p className="text-slate-400 mt-1 text-sm">Enter your email to receive a reset link</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5 font-label">Email Address</label>
          <input
            type="email"
            placeholder="your@email.com"
            {...register('email')}
            disabled={isLoading}
            className="w-full rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition disabled:opacity-50"
            style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' }}
          />
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
        >
          {isLoading ? <><Loader2 size={16} className="animate-spin" /> Sending…</> : 'Send Reset Link'}
        </button>

        <p className="text-center text-sm text-slate-500">
          Remember your password?{' '}
          <Link href="/sign-in" className="font-semibold hover:underline" style={{ color: '#00E5FF' }}>Sign In</Link>
        </p>
      </form>
    </div>
  );
}
