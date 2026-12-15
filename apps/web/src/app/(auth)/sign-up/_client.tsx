'use client';


import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/lib/api';
import { Role } from '@/types';
import { Loader2, Briefcase, Users, GraduationCap, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { OpenHireLogo } from '@/components/ui/logo';

const roleRoutes: Record<string, string> = {
  JOB_SEEKER: '/dashboard',
  RECRUITER: '/recruiter/dashboard',
  CAREER_COUNSELOR: '/counselor/dashboard',
};

const registerSchema = z.object({
  role: z.enum(['JOB_SEEKER', 'RECRUITER', 'CAREER_COUNSELOR']),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

const roles = [
  { id: 'JOB_SEEKER', name: 'Job Seeker', description: 'Find your next opportunity', icon: Briefcase },
  { id: 'RECRUITER', name: 'Recruiter', description: 'Hire top talent for your team', icon: Users },
  { id: 'CAREER_COUNSELOR', name: 'Career Counselor', description: 'Guide professionals to grow', icon: GraduationCap },
];

// Map URL param values to role IDs
const roleParamMap: Record<string, string> = {
  seeker: 'JOB_SEEKER',
  job_seeker: 'JOB_SEEKER',
  recruiter: 'RECRUITER',
  hire: 'RECRUITER',
  coach: 'CAREER_COUNSELOR',
  counselor: 'CAREER_COUNSELOR',
};

export default function SignUpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register: registerUser } = useAuth();
  const [step, setStep] = useState<'role' | 'details' | 'verify'>('role');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [providers, setProviders] = useState({ google: false, linkedin: false });
  const [error, setError] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [tosAccepted, setTosAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  useEffect(() => {
    authApi.getProviders()
      .then((res) => setProviders((res.data as any).data))
      .catch(() => {});
  }, []);

  // Pre-select role from URL param and jump directly to details
  useEffect(() => {
    const roleParam = searchParams.get('role')?.toLowerCase();
    if (roleParam && roleParamMap[roleParam]) {
      const mappedRole = roleParamMap[roleParam];
      setSelectedRole(mappedRole);
      setValue('role', mappedRole as any);
      setStep('details');
    }
  }, [searchParams, setValue]);

  const onSubmit = async (data: RegisterFormData) => {
    setError('');
    if (data.password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!tosAccepted) {
      setError('You must accept the Terms of Service to continue');
      return;
    }
    try {
      setIsLoading(true);
      const result = await registerUser(data.email, data.password, data.firstName, data.lastName, data.role as Role);
      if (!result.emailVerified) {
        setRegisteredEmail(data.email);
        toast.success('Account created! Please check your email for a verification code.');
        setStep('verify');
      } else {
        toast.success('Account created! Welcome to OpenHire.');
        const role = useAuthStore.getState().user?.role as string;
        const routes: Record<string, string> = {
          JOB_SEEKER: '/dashboard',
          RECRUITER: '/recruiter/dashboard',
          CAREER_COUNSELOR: '/counselor/dashboard',
        };
        router.push(routes[role] || '/dashboard');
      }
    } catch (err: any) {
      const message = err?.response?.data?.error?.message || err?.message || 'Registration failed. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const cardStyle = { backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' };

  if (step === 'verify') {
    router.replace(`/verify-email?email=${encodeURIComponent(registeredEmail)}`);
    return null;
  }

  if (step === 'role') {
    return (
      <div className="rounded-2xl border p-8" style={cardStyle}>
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <OpenHireLogo height={36} />
          </Link>
          <h1 className="text-2xl font-bold text-white font-headline">Join OpenHire</h1>
          <p className="text-slate-400 mt-1 text-sm">Choose how you want to use the platform</p>
        </div>

        {/* Social sign-up — only shown when configured */}
        {(providers.google || providers.linkedin) && (
          <>
            <div className="space-y-2.5 mb-5">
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
                  Sign up with Google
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
                  Sign up with LinkedIn
                </a>
              )}
            </div>

            <div className="relative flex items-center gap-3 mb-3">
              <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }} />
              <span className="text-xs text-slate-500">or choose your role</span>
              <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }} />
            </div>
          </>
        )}

        <div className="space-y-3">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.id}
                onClick={() => {
                    setSelectedRole(role.id);
                    setValue('role', role.id as any);
                    setValue('firstName', '');
                    setValue('lastName', '');
                    setValue('email', '');
                    setValue('password', '');
                    setConfirmPassword('');
                    setError('');
                    setStep('details');
                  }}
                className="w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all hover:border-cyan-400/40"
                style={{ backgroundColor: '#262a31', borderColor: 'rgba(255,255,255,0.08)' }}
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'rgba(0,229,255,0.1)' }}>
                  <Icon size={18} style={{ color: '#00E5FF' }} />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{role.name}</p>
                  <p className="text-xs text-slate-400">{role.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link href="/sign-in" className="font-semibold hover:underline" style={{ color: '#00E5FF' }}>Sign in</Link>
        </p>
      </div>
    );
  }

  const currentRole = roles.find(r => r.id === selectedRole);

  return (
    <div className="rounded-2xl border p-8" style={cardStyle}>
      <div className="text-center mb-6">
        <Link href="/" className="inline-block mb-4">
          <OpenHireLogo height={32} />
        </Link>
        <button onClick={() => setStep('role')} className="text-xs text-slate-400 hover:text-slate-200 mb-3 flex items-center gap-1 mx-auto">
          ← Back
        </button>
        <h1 className="text-2xl font-bold text-white font-headline">Create Your Account</h1>
        {currentRole && (
          <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
            <currentRole.icon size={12} />
            {currentRole.name}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 font-label">First Name</label>
            <input {...register('firstName')} disabled={isLoading} placeholder="Alex" className="w-full rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none" style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' }} />
            {errors.firstName && <p className="text-red-400 text-xs mt-1">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 font-label">Last Name</label>
            <input {...register('lastName')} disabled={isLoading} placeholder="Rivera" className="w-full rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none" style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' }} />
            {errors.lastName && <p className="text-red-400 text-xs mt-1">{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5 font-label">Email Address</label>
          <input type="email" {...register('email')} disabled={isLoading} placeholder="you@example.com" className="w-full rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none" style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' }} />
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5 font-label">Password</label>
          <div className="relative">
            <input type={showPassword ? 'text' : 'password'} {...register('password')} disabled={isLoading} placeholder="Min. 8 characters" className="w-full rounded-xl px-3 py-2.5 pr-10 text-sm text-white placeholder-slate-500 outline-none" style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' }} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5 font-label">Confirm Password</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={isLoading} placeholder="Re-enter password" className="w-full rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none" style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' }} />
        </div>

        <div className="flex items-start gap-2">
          <input type="checkbox" id="tos" checked={tosAccepted} onChange={(e) => setTosAccepted(e.target.checked)} className="mt-1 rounded" />
          <label htmlFor="tos" className="text-xs text-slate-400">
            I agree to the{' '}
            <a href="/terms" className="hover:underline" style={{ color: '#00E5FF' }} target="_blank" rel="noreferrer">Terms of Service</a>
            {' '}and{' '}
            <a href="/privacy" className="hover:underline" style={{ color: '#00E5FF' }} target="_blank" rel="noreferrer">Privacy Policy</a>
          </label>
        </div>

        <input type="hidden" {...register('role')} />

        {error && (
          <div className="rounded-lg p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50 mt-2"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
        >
          {isLoading ? <><Loader2 size={16} className="animate-spin" /> Creating…</> : 'Create Account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link href="/sign-in" className="font-semibold hover:underline" style={{ color: '#00E5FF' }}>Sign in</Link>
      </p>
    </div>
  );
}
