'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { Check, Zap, Shield, Users, Brain, MessageSquare, BarChart3, ArrowRight, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { subscriptionApi } from '@/lib/api';

const jobseekerPlans = [
  {
    name: 'Free',
    monthlyPrice: 0,
    description: 'Get started with your job search',
    href: '/sign-up?role=seeker',
    features: [
      'Browse & search all jobs',
      'Apply to 5 jobs / month',
      'Basic resume builder',
      'Limited AI job matches',
      'Email support',
    ],
  },
  {
    name: 'Pro',
    monthlyPrice: 9.99,
    description: 'Everything you need to land the job',
    href: '/sign-up?role=seeker',
    featured: true,
    features: [
      'Unlimited applications',
      'AI resume optimization',
      'AI cover letter generator',
      'Priority job matches',
      'Career counseling sessions',
      'Interview prep toolkit',
      'Priority support',
    ],
  },
  {
    name: 'Elite',
    monthlyPrice: 29.99,
    description: 'Maximum edge in competitive markets',
    href: '/sign-up?role=seeker',
    features: [
      'Everything in Pro',
      '1-on-1 career counseling',
      'LinkedIn profile boost',
      'Salary negotiation guide',
      'Dedicated career coach',
      'Recruiter direct outreach',
      'Skills gap analysis',
    ],
  },
];

const recruiterPlans = [
  {
    name: 'Starter',
    monthlyPrice: 299,
    description: 'For small teams hiring up to 5 roles',
    href: '/sign-up?role=recruiter',
    features: [
      'Post up to 5 active jobs',
      'Basic candidate screening',
      'AI candidate matching',
      'Application management',
      '30-day job listing',
      'Email support',
    ],
  },
  {
    name: 'Business',
    monthlyPrice: 799,
    description: 'For growing companies scaling fast',
    href: '/sign-up?role=recruiter',
    featured: true,
    features: [
      'Post up to 25 active jobs',
      'Advanced AI screening',
      'AI candidate ranking',
      'Team collaboration tools',
      'Interview scheduling',
      'Analytics dashboard',
      'Priority support',
      '60-day job listing',
    ],
  },
  {
    name: 'Enterprise',
    monthlyPrice: 2499,
    description: 'Unlimited scale with white-glove service',
    href: '/contact',
    features: [
      'Unlimited job posts',
      'Custom AI workflows',
      'Dedicated account manager',
      'API & ATS integrations',
      'White-label options',
      'Custom analytics',
      'SLA guarantee',
      'Volume discounts',
    ],
  },
];

const faqs = [
  { q: 'Can I switch plans at any time?', a: 'Yes. Upgrade or downgrade at any time. Changes take effect immediately and are prorated.' },
  { q: 'Is there a free trial for paid plans?', a: 'Job seeker Pro includes a 7-day free trial. Recruiter plans can request a 14-day demo.' },
  { q: 'What payment methods do you accept?', a: 'We accept all major credit cards, debit cards, and PayPal via Stripe.' },
  { q: 'How does the AI matching work?', a: 'Our AI analyzes your profile, skills, experience, and preferences to surface the best-fit jobs or candidates — updated in real time.' },
  { q: 'Do you offer refunds?', a: 'Yes. We offer a 14-day money-back guarantee for all paid plans, no questions asked.' },
];

export default function PricingPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [userType, setUserType] = useState<'jobseeker' | 'recruiter'>('jobseeker');
  const [annual, setAnnual] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<string | null>(null);
  const plans = userType === 'jobseeker' ? jobseekerPlans : recruiterPlans;
  const discount = 0.2; // 20% annual discount

  // Real plans from the backend (used to start checkout for logged-in users)
  const { data: backendPlans } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: () => subscriptionApi.getPlans().then((r: any) => r.data?.data ?? r.data ?? []).catch(() => []),
    staleTime: 5 * 60_000,
  });

  // Start a real Stripe checkout when possible, else fall back to sign-up.
  const handleSelect = async (plan: any) => {
    if (plan.name === 'Enterprise') { router.push('/contact'); return; }
    const role = userType === 'jobseeker' ? 'seeker' : 'recruiter';
    if (!isAuthenticated) { router.push(`/sign-up?role=${role}`); return; }
    if (plan.monthlyPrice === 0) { router.push('/dashboard'); return; }

    // Match the marketing card to a real backend plan by name (best-effort)
    const match = (backendPlans as any[] | undefined)?.find(
      (p) => String(p.name).toLowerCase() === plan.name.toLowerCase()
    );
    if (!match) { toast.error('This plan is not available for checkout yet. Please contact support.'); return; }

    try {
      setCheckoutPlan(plan.name);
      const res = await subscriptionApi.createCheckout(match.id);
      const url = (res.data as any)?.data?.url ?? (res.data as any)?.url;
      if (url) { window.location.href = url; return; }
      toast.error('Could not start checkout. Please try again.');
    } catch (err: any) {
      const code = err?.response?.data?.error?.code;
      toast.error(code === 'STRIPE_NOT_CONFIGURED'
        ? 'Payments are not enabled yet. Please check back soon.'
        : (err?.response?.data?.error?.message ?? 'Could not start checkout.'));
    } finally {
      setCheckoutPlan(null);
    }
  };

  const displayPrice = (monthly: number) => {
    if (monthly === 0) return '$0';
    const price = annual ? monthly * (1 - discount) : monthly;
    return `$${price % 1 === 0 ? price.toFixed(0) : price.toFixed(2)}`;
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0e14', color: '#dfe2eb' }}>
      {/* Ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] pointer-events-none z-0"
        style={{ background: 'radial-gradient(ellipse, rgba(0,229,255,0.05) 0%, transparent 70%)', filter: 'blur(80px)' }} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">

        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-4"
            style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}>
            PRICING
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Simple,{' '}
            <span style={{ background: 'linear-gradient(135deg, #00E5FF, #7B2FFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Transparent
            </span>{' '}
            Pricing
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            No hidden fees. Cancel anytime. Start free and scale as you grow.
          </p>
        </div>

        {/* User type toggle */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
          <div className="flex rounded-xl p-1 gap-1" style={{ backgroundColor: '#1c2026' }}>
            {(['jobseeker', 'recruiter'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setUserType(type)}
                className="px-6 py-2.5 rounded-lg text-sm font-semibold transition-all"
                style={userType === type
                  ? { background: 'linear-gradient(135deg, #00E5FF20, #7B2FFF20)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.3)' }
                  : { color: '#94a3b8' }
                }
              >
                {type === 'jobseeker' ? '👤 Job Seekers' : '🏢 Recruiters'}
              </button>
            ))}
          </div>

          {/* Annual toggle */}
          <button
            onClick={() => setAnnual(!annual)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all"
            style={{ backgroundColor: annual ? 'rgba(0,229,255,0.1)' : '#1c2026', border: '1px solid rgba(255,255,255,0.08)', color: annual ? '#00E5FF' : '#94a3b8' }}
          >
            <div className={`w-8 h-4 rounded-full relative transition-colors ${annual ? 'bg-cyan-400' : 'bg-slate-600'}`}>
              <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${annual ? 'right-0.5' : 'left-0.5'}`} />
            </div>
            Annual billing
            {annual && <span className="text-xs font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: 'rgba(0,229,255,0.2)', color: '#00E5FF' }}>-20%</span>}
          </button>
        </div>

        {/* Plan cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border p-7 flex flex-col transition-all ${plan.featured ? 'md:-translate-y-2' : ''}`}
              style={{
                backgroundColor: plan.featured ? 'rgba(0,229,255,0.03)' : '#1c2026',
                borderColor: plan.featured ? 'rgba(0,229,255,0.35)' : 'rgba(255,255,255,0.07)',
                boxShadow: plan.featured ? '0 0 40px rgba(0,229,255,0.08)' : 'none',
              }}
            >
              {plan.featured && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold whitespace-nowrap"
                  style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}>
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-1" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{plan.name}</h3>
                <p className="text-slate-400 text-sm">{plan.description}</p>
                <div className="mt-5 flex items-end gap-1">
                  <span className="text-4xl font-extrabold" style={{ color: plan.featured ? '#00E5FF' : '#fff', fontFamily: 'Space Grotesk, sans-serif' }}>
                    {displayPrice(plan.monthlyPrice)}
                  </span>
                  {plan.monthlyPrice > 0 && (
                    <span className="text-slate-400 text-sm mb-1">/{annual ? 'mo, billed annually' : 'month'}</span>
                  )}
                </div>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Check size={15} className="mt-0.5 flex-shrink-0" style={{ color: '#00E5FF' }} />
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSelect(plan)}
                disabled={checkoutPlan === plan.name}
                className="w-full py-3 rounded-xl text-sm font-bold text-center transition-all hover:opacity-90 inline-flex items-center justify-center gap-2 disabled:opacity-60"
                style={plan.featured
                  ? { background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }
                  : { border: '1px solid rgba(255,255,255,0.12)', color: '#dfe2eb', backgroundColor: 'transparent' }
                }
              >
                {checkoutPlan === plan.name && <Loader2 size={14} className="animate-spin" />}
                {plan.name === 'Enterprise'
                  ? 'Contact Sales'
                  : plan.monthlyPrice === 0
                  ? 'Start Free'
                  : isAuthenticated ? 'Upgrade' : 'Get Started'}
              </button>
            </div>
          ))}
        </div>

        {/* Feature comparison highlights */}
        <div className="mb-20">
          <h2 className="text-2xl font-bold text-white text-center mb-10" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Everything you need to {userType === 'jobseeker' ? 'land your dream job' : 'hire top talent'}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(userType === 'jobseeker' ? [
              { icon: Brain, title: 'AI Resume Optimizer', desc: 'Tailor your resume to any job description with a single click.' },
              { icon: Zap, title: 'Smart Job Matching', desc: 'AI surfaces roles that match your skills, salary, and location preferences.' },
              { icon: MessageSquare, title: 'Cover Letter AI', desc: 'Generate compelling, personalized cover letters in seconds.' },
              { icon: BarChart3, title: 'Application Tracker', desc: 'Track every application, interview, and offer in one dashboard.' },
              { icon: Users, title: 'Career Counseling', desc: '1-on-1 sessions with verified career coaches and industry mentors.' },
              { icon: Shield, title: 'Interview Prep', desc: 'Practice with AI-powered mock interviews tailored to your target role.' },
            ] : [
              { icon: Brain, title: 'AI Candidate Ranking', desc: 'Automatically rank applicants by skill fit, experience, and culture match.' },
              { icon: Zap, title: 'Smart Screening', desc: 'AI pre-screens candidates so you only interview the best-fit applicants.' },
              { icon: BarChart3, title: 'Hiring Analytics', desc: 'Track time-to-hire, source quality, and pipeline health in real time.' },
              { icon: Users, title: 'Team Collaboration', desc: 'Share notes, scores, and decisions with your entire hiring team.' },
              { icon: MessageSquare, title: 'Candidate Outreach', desc: 'Automated, personalized outreach sequences to keep candidates warm.' },
              { icon: Shield, title: 'ATS Integration', desc: 'Sync with your existing ATS via our API — no disruption to your workflow.' },
            ]).map(({ icon: Icon, title, desc }) => (
              <div key={title} className="p-5 rounded-2xl border" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.06)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: 'rgba(0,229,255,0.1)' }}>
                  <Icon size={18} style={{ color: '#00E5FF' }} />
                </div>
                <h4 className="font-semibold text-white mb-1">{title}</h4>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto mb-16">
          <h2 className="text-2xl font-bold text-white text-center mb-8" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map(({ q, a }) => (
              <div key={q} className="p-5 rounded-2xl border" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.06)' }}>
                <p className="font-semibold text-white mb-2">{q}</p>
                <p className="text-sm text-slate-400 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center rounded-2xl p-12 border relative overflow-hidden"
          style={{ backgroundColor: '#1c2026', borderColor: 'rgba(0,229,255,0.15)' }}>
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, rgba(0,229,255,0.05), transparent 70%)' }} />
          <h2 className="text-3xl font-extrabold text-white mb-3 relative" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Ready to get started?
          </h2>
          <p className="text-slate-400 mb-8 relative">Join thousands of job seekers and companies already using OpenHire.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center relative">
            <Link href="/sign-up?role=seeker" className="px-8 py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 inline-block"
              style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}>
              Start as Job Seeker <ArrowRight className="inline ml-1" size={14} />
            </Link>
            <Link href="/sign-up?role=recruiter" className="px-8 py-3 rounded-xl font-bold text-sm border transition-all hover:border-cyan-400/40 inline-block"
              style={{ borderColor: 'rgba(255,255,255,0.12)', color: '#dfe2eb' }}>
              Start Hiring
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
