'use client';


import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { Eye, EyeOff, Loader2, KeyRound } from 'lucide-react';

const schema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

type FormData = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const cardStyle = { backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' };
  const inputStyle = { backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' };

  if (!token) {
    return (
      <div className="rounded-2xl border p-8 text-center" style={cardStyle}>
        <h2 className="text-xl font-bold text-white font-headline mb-2">Invalid Link</h2>
        <p className="text-slate-400 text-sm mb-6">The reset link is invalid or has expired.</p>
        <button
          onClick={() => router.push('/forgot-password')}
          className="w-full py-2.5 rounded-xl text-sm font-bold"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
        >
          Request New Reset Link
        </button>
      </div>
    );
  }

  const onSubmit = async (data: FormData) => {
    try {
      setIsLoading(true);
      await api.post('/auth/reset-password', { token, newPassword: data.password });
      toast.success('Password reset successfully');
      router.push('/sign-in');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border p-8" style={cardStyle}>
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'rgba(0,229,255,0.1)' }}>
          <KeyRound size={24} style={{ color: '#00E5FF' }} />
        </div>
        <h1 className="text-2xl font-bold text-white font-headline">Set New Password</h1>
        <p className="text-slate-400 mt-1 text-sm">Create a strong password for your account</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5 font-label">New Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter new password"
              {...register('password')}
              disabled={isLoading}
              className="w-full rounded-xl px-4 py-2.5 pr-10 text-sm text-white placeholder-slate-500 outline-none transition disabled:opacity-50"
              style={inputStyle}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5 font-label">Confirm Password</label>
          <div className="relative">
            <input
              type={showConfirm ? 'text' : 'password'}
              placeholder="Confirm password"
              {...register('confirmPassword')}
              disabled={isLoading}
              className="w-full rounded-xl px-4 py-2.5 pr-10 text-sm text-white placeholder-slate-500 outline-none transition disabled:opacity-50"
              style={inputStyle}
            />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
        >
          {isLoading ? <><Loader2 size={16} className="animate-spin" /> Resetting…</> : 'Reset Password'}
        </button>
      </form>
    </div>
  );
}
