'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Brain, Zap, BarChart3, Users, MessageSquare, Shield,
  FileText, Star, Briefcase, GraduationCap, Bell, Globe,
  Calendar, TrendingUp, CheckCircle, ArrowRight, Sparkles,
  Search, Filter, BookOpen, Award, Target, Cpu,
} from 'lucide-react';

const tabs = ['Job Seekers', 'Recruiters', 'Career Coaches'] as const;
type Tab = typeof tabs[number];

const seekerFeatures = [
  {
    icon: Brain,
    color: '#00E5FF',
    title: 'AI Resume Optimizer',
    desc: 'Upload your resume and a job description. Our AI rewrites your bullet points, improves ATS compatibility, and highlights your most relevant skills — in seconds.',
    bullets: ['ATS keyword optimization', 'Skill gap identification', 'One-click tailoring per job', 'Before/after score comparison'],
  },
  {
    icon: Zap,
    color: '#7B2FFF',
    title: 'Smart Job Matching',
    desc: 'Our matching engine goes beyond keywords. It analyzes your full profile, work history, and preferences to surface roles you\'ll actually want to apply to.',
    bullets: ['Real-time match scores', 'Salary range alignment', 'Culture & location fit', 'Weekly match digest'],
  },
  {
    icon: MessageSquare,
    color: '#00E5FF',
    title: 'AI Cover Letter Generator',
    desc: 'Generate personalized, compelling cover letters tailored to each job — not generic templates. Sound like yourself, not a robot.',
    bullets: ['Role-specific personalization', 'Tone matching', 'Multiple style options', 'Instant regeneration'],
  },
  {
    icon: Shield,
    color: '#F5C218',
    title: 'Interview Prep',
    desc: 'Practice with AI mock interviews that simulate real conversations. Get instant feedback on your answers, body language cues, and confidence signals.',
    bullets: ['Role-specific question banks', 'AI answer feedback', 'STAR method coaching', 'Confidence scoring'],
  },
  {
    icon: BarChart3,
    color: '#7B2FFF',
    title: 'Application Tracker',
    desc: 'Never lose track of where you applied. View every application, stage, next action, and deadline in one organized dashboard.',
    bullets: ['Pipeline kanban view', 'Deadline reminders', 'Response rate analytics', 'Follow-up prompts'],
  },
  {
    icon: Users,
    color: '#00E5FF',
    title: 'Career Counseling',
    desc: 'Book sessions with verified career coaches and industry mentors. Get expert guidance on career pivots, salary negotiation, and long-term strategy.',
    bullets: ['Verified expert coaches', 'Video & chat sessions', 'Personalized roadmaps', 'Session recordings'],
  },
  {
    icon: FileText,
    color: '#F5C218',
    title: 'Resume Builder',
    desc: 'Start from scratch or import your existing resume. Choose from professional templates, then let AI refine every section.',
    bullets: ['20+ ATS-friendly templates', 'Section-by-section AI tips', 'PDF & DOCX export', 'Real-time preview'],
  },
  {
    icon: BookOpen,
    color: '#7B2FFF',
    title: 'Upskilling & Courses',
    desc: 'Discover and enroll in courses to fill your skill gaps. Recommendations are based on the jobs you\'re applying for.',
    bullets: ['AI-recommended courses', 'Certificate tracking', 'Partner institution content', 'Progress on your profile'],
  },
];

const recruiterFeatures = [
  {
    icon: Cpu,
    color: '#00E5FF',
    title: 'AI Candidate Screening',
    desc: 'Stop reading 500 resumes manually. AI pre-screens every applicant against your job requirements and ranks them by fit — before you ever log in.',
    bullets: ['Auto-ranking by job fit', 'Skills & experience scoring', 'Custom screening criteria', 'Bias-reduced evaluation'],
  },
  {
    icon: Target,
    color: '#7B2FFF',
    title: 'Smart Candidate Matching',
    desc: 'Post a job and instantly see a ranked pool of matched candidates from our talent database — including passive job seekers.',
    bullets: ['Active + passive talent', 'Match score explanation', 'Saved search alerts', 'Lookalike candidate search'],
  },
  {
    icon: BarChart3,
    color: '#F5C218',
    title: 'Hiring Analytics',
    desc: 'Measure what matters. Track time-to-hire, source quality, funnel conversion, and team performance across every open role.',
    bullets: ['Time-to-hire tracking', 'Source effectiveness', 'Funnel drop-off analysis', 'Custom reports & exports'],
  },
  {
    icon: Users,
    color: '#00E5FF',
    title: 'Team Collaboration',
    desc: 'Hire as a team, not in silos. Share candidate profiles, leave structured feedback, and make data-driven hiring decisions together.',
    bullets: ['Shared candidate notes', 'Score cards & rubrics', 'Interview assignment', 'Decision audit trail'],
  },
  {
    icon: Calendar,
    color: '#7B2FFF',
    title: 'Interview Scheduling',
    desc: 'End the back-and-forth. Let candidates self-schedule based on your team\'s availability. Sync with Google Calendar and Outlook.',
    bullets: ['Candidate self-scheduling', 'Calendar sync', 'Automated reminders', 'Video link generation'],
  },
  {
    icon: MessageSquare,
    color: '#F5C218',
    title: 'Candidate Outreach',
    desc: 'Reach out to passive candidates with personalized, automated sequences that don\'t feel like mass email blasts.',
    bullets: ['Personalization at scale', 'Multi-step sequences', 'Open & reply tracking', 'A/B testing'],
  },
  {
    icon: Zap,
    color: '#00E5FF',
    title: 'Job Post Optimizer',
    desc: 'Write job descriptions that attract the right people. AI analyzes your draft and suggests improvements for clarity, inclusivity, and reach.',
    bullets: ['Bias-free language check', 'Readability scoring', 'Keyword suggestions', 'Multi-channel distribution'],
  },
  {
    icon: Globe,
    color: '#7B2FFF',
    title: 'API & ATS Integrations',
    desc: 'Slot OpenHire into your existing workflow. Connect to popular ATS platforms or build custom integrations via our REST API.',
    bullets: ['REST API access', 'Webhook support', 'Greenhouse, Lever, Workday', 'Zapier integration'],
  },
];

const coachFeatures = [
  {
    icon: GraduationCap,
    color: '#00E5FF',
    title: 'Coach Profile & Marketplace',
    desc: 'Build your professional presence on OpenHire\'s marketplace and get discovered by job seekers actively looking for guidance.',
    bullets: ['Verified coach badge', 'Niche specializations', 'Public profile & reviews', 'Organic discoverability'],
  },
  {
    icon: Calendar,
    color: '#7B2FFF',
    title: 'Session Booking & Scheduling',
    desc: 'Set your availability and let clients book sessions seamlessly. Manage your calendar, video links, and session history in one place.',
    bullets: ['Availability calendar', 'Automated reminders', 'Video integration', 'Session history'],
  },
  {
    icon: TrendingUp,
    color: '#F5C218',
    title: 'Earnings Dashboard',
    desc: 'Track your revenue, upcoming sessions, and client retention rate. Get paid reliably with Stripe-powered payouts.',
    bullets: ['Real-time earnings view', 'Stripe payouts', 'Session analytics', 'Client lifetime value'],
  },
  {
    icon: FileText,
    color: '#00E5FF',
    title: 'Client Progress Tracking',
    desc: 'Set goals, track milestones, and share progress reports with your clients. Keep everyone accountable between sessions.',
    bullets: ['Goal setting & tracking', 'Milestone checklists', 'Progress reports', 'Session notes & recordings'],
  },
  {
    icon: BookOpen,
    color: '#7B2FFF',
    title: 'Content & Resource Sharing',
    desc: 'Build and share your own library of career resources, templates, and guides with clients — or make them public to build authority.',
    bullets: ['Resource library', 'Template sharing', 'Public content pages', 'Lead generation tools'],
  },
  {
    icon: Award,
    color: '#F5C218',
    title: 'Certifications & Credentials',
    desc: 'Display your professional certifications, education, and credentials directly on your coach profile for maximum trust.',
    bullets: ['Credential display', 'Verification badges', 'Expertise tags', 'Endorsements from clients'],
  },
];

const featureMap: Record<Tab, typeof seekerFeatures> = {
  'Job Seekers': seekerFeatures,
  'Recruiters': recruiterFeatures,
  'Career Coaches': coachFeatures,
};

const ctaMap: Record<Tab, { href: string; label: string }> = {
  'Job Seekers': { href: '/sign-up?role=seeker', label: 'Start Job Searching Free' },
  'Recruiters': { href: '/sign-up?role=recruiter', label: 'Start Hiring Today' },
  'Career Coaches': { href: '/sign-up?role=coach', label: 'Become a Coach' },
};

export default function FeaturesPage() {
  const [activeTab, setActiveTab] = useState<Tab>('Job Seekers');
  const features = featureMap[activeTab];
  const cta = ctaMap[activeTab];

  return (
    <div style={{ backgroundColor: '#0a0e14', color: '#dfe2eb', minHeight: '100vh' }}>
      {/* Ambient */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] pointer-events-none z-0"
        style={{ background: 'radial-gradient(ellipse, rgba(0,229,255,0.05) 0%, transparent 70%)', filter: 'blur(80px)' }} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">

        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold mb-5"
            style={{ backgroundColor: 'rgba(0,229,255,0.08)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}>
            <Sparkles size={12} />
            PLATFORM FEATURES
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-5" style={{ fontFamily: 'Space Grotesk, sans-serif', lineHeight: 1.1 }}>
            Built for every step of{' '}
            <span style={{ background: 'linear-gradient(135deg, #00E5FF, #7B2FFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              the hiring journey
            </span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Whether you&apos;re searching for a job, scaling a team, or guiding careers — OpenHire has the AI-powered tools to do it faster and smarter.
          </p>
        </div>

        {/* Tab selector */}
        <div className="flex justify-center mb-14">
          <div className="flex rounded-2xl p-1 gap-1" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)' }}>
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={activeTab === tab
                  ? { background: 'linear-gradient(135deg, rgba(0,229,255,0.15), rgba(123,47,255,0.15))', color: '#fff', border: '1px solid rgba(0,229,255,0.25)' }
                  : { color: '#64748b' }
                }
              >
                {tab === 'Job Seekers' ? '👤' : tab === 'Recruiters' ? '🏢' : '🎓'} {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Feature grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {features.map(({ icon: Icon, color, title, desc, bullets }) => (
            <div
              key={title}
              className="rounded-2xl p-6 border transition-all hover:border-opacity-40 group"
              style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.06)' }}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${color}15` }}>
                  <Icon size={22} style={{ color }} />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '1.05rem' }}>{title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4">{desc}</p>
                  <ul className="grid grid-cols-2 gap-1.5">
                    {bullets.map(b => (
                      <li key={b} className="flex items-center gap-1.5 text-xs text-slate-300">
                        <CheckCircle size={11} style={{ color, flexShrink: 0 }} />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Platform-wide features strip */}
        <div className="rounded-2xl border p-8 mb-16" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.06)' }}>
          <h2 className="text-xl font-bold text-white text-center mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Available across all plans
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Bell, label: 'Smart Notifications' },
              { icon: Shield, label: 'Data Privacy & Security' },
              { icon: Globe, label: 'Mobile Responsive' },
              { icon: Search, label: 'Advanced Search & Filters' },
              { icon: MessageSquare, label: 'Real-Time Messaging' },
              { icon: Star, label: 'Reviews & Ratings' },
              { icon: Filter, label: 'Custom Dashboards' },
              { icon: Briefcase, label: 'Company Profiles' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5 p-3 rounded-xl" style={{ backgroundColor: '#262a31' }}>
                <Icon size={15} style={{ color: '#00E5FF', flexShrink: 0 }} />
                <span className="text-xs text-slate-300">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center rounded-2xl p-12 border relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, rgba(0,229,255,0.05), rgba(123,47,255,0.05))', borderColor: 'rgba(0,229,255,0.15)' }}>
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, rgba(0,229,255,0.07), transparent 70%)' }} />
          <h2 className="text-3xl font-extrabold text-white mb-3 relative" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Try every feature free
          </h2>
          <p className="text-slate-400 mb-8 relative">No credit card required. Start in 60 seconds.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center relative">
            <Link href={cta.href}
              className="px-8 py-3.5 rounded-xl font-bold text-sm transition-all hover:scale-105 inline-flex items-center gap-2 justify-center"
              style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}>
              {cta.label} <ArrowRight size={15} />
            </Link>
            <Link href="/pricing"
              className="px-8 py-3.5 rounded-xl font-bold text-sm border transition-all hover:border-cyan-400/40 inline-block text-center"
              style={{ borderColor: 'rgba(255,255,255,0.12)', color: '#dfe2eb' }}>
              View Pricing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
