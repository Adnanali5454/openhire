import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Zap, Users, Brain, Target, CheckCircle, Rocket } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About OpenHire — AI-Powered Recruitment Platform',
  description: 'Learn about OpenHire — our mission to transform hiring with AI, the team behind the platform, and where we are headed.',
  openGraph: {
    title: 'About Us | OpenHire',
    description: 'OpenHire is building the AI-powered recruitment platform that connects the right talent with the right opportunity — at the speed of intelligence.',
    url: 'https://example.com/about',
    siteName: 'OpenHire',
    type: 'website',
  },
  alternates: {
    canonical: 'https://example.com/about',
  },
};

const milestones = [
  {
    year: '2024',
    quarter: 'Q1',
    title: 'The Idea Takes Shape',
    desc: 'Identified the core inefficiency: recruitment was drowning in noise. The vision for an AI-native platform that could cut time-to-hire in half was born.',
  },
  {
    year: '2024',
    quarter: 'Q2',
    title: 'Architecture & Foundation',
    desc: 'Core platform architecture designed. Backend API, auth system, and AI matching engine scaffolded. First lines of production code committed.',
  },
  {
    year: '2024',
    quarter: 'Q3–Q4',
    title: 'Platform Build',
    desc: 'Job seeker dashboard, recruiter pipeline, AI resume analysis, and counseling marketplace built end-to-end. Internal alpha testing begins.',
  },
  {
    year: '2025',
    quarter: 'Q1',
    title: 'Beta Launch',
    desc: 'Public beta opens. First cohort of recruiters and job seekers onboard. Feedback loop established. Real matching data flowing through the AI engine.',
  },
  {
    year: '2025',
    quarter: 'Q2 →',
    title: 'Scale & Expand',
    desc: 'Growing user base, marketplace integrations, and enterprise recruiter tooling. Building toward Series A and national expansion.',
  },
];

const values = [
  {
    icon: Brain,
    title: 'Intelligence Over Volume',
    desc: 'We believe better signal — not more noise — is what transforms outcomes. Every feature is designed to surface what actually matters.',
    color: '#00E5FF',
  },
  {
    icon: Target,
    title: 'Precision Matters',
    desc: 'A 97% match is not the same as a 78% match. We obsess over accuracy because the stakes — careers and companies — are too high for approximations.',
    color: '#d1bcff',
  },
  {
    icon: Users,
    title: 'Human Connection First',
    desc: 'Automation handles the mundane. We free humans to do the one thing machines cannot: build real relationships. Technology should amplify — not replace — that.',
    color: '#10b981',
  },
  {
    icon: Zap,
    title: 'Speed Without Compromise',
    desc: 'Time-to-hire is a competitive advantage. We engineered the platform to move fast, without cutting corners on quality or candidate experience.',
    color: '#f59e0b',
  },
];

export default function AboutPage() {
  return (
    <div style={{ backgroundColor: '#0a0e14', minHeight: '100vh', color: '#dfe2eb' }}>

      {/* ── Hero ── */}
      <section className="relative pt-20 pb-16 px-4 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-80 blur-3xl opacity-8 pointer-events-none" style={{ background: 'radial-gradient(ellipse at top, rgba(0,229,255,0.08), transparent)' }} />
        <div className="max-w-4xl mx-auto relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6" style={{ background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.15)', color: '#00E5FF' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-pulse" />
            Our Story
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight mb-6" style={{ fontFamily: 'var(--font-headline, sans-serif)' }}>
            Built for the{' '}
            <span style={{ background: 'linear-gradient(135deg, #00E5FF, #9cf0ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Future of Work.
            </span>
          </h1>
          <p className="text-lg text-white/60 max-w-2xl leading-relaxed">
            OpenHire is an AI-powered recruitment intelligence platform built to eliminate the friction between talent and opportunity.
            We don&apos;t just match résumés to job descriptions — we orchestrate entire hiring journeys with the precision of a neural engine
            and the warmth of human judgment.
          </p>
        </div>
      </section>

      {/* ── Mission ── */}
      <section className="py-16 px-4" style={{ background: 'rgba(255,255,255,0.015)' }}>
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">Our Mission</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight mb-5">
              Make great hiring{' '}
              <em style={{ fontStyle: 'italic', background: 'linear-gradient(135deg, #00E5FF, #d1bcff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                inevitable.
              </em>
            </h2>
            <p className="text-white/60 leading-relaxed mb-4">
              The traditional hiring process is broken on both ends. Job seekers apply into black holes. Recruiters drown in applications
              while the best candidates walk out the back door. Offers are extended too late. Careers stall due to a mismatch between
              aspiration and opportunity.
            </p>
            <p className="text-white/60 leading-relaxed">
              OpenHire was built to fix all of that — by applying predictive intelligence, behavioral analytics, and AI-driven automation
              to every stage of the hiring lifecycle. The result is a platform where the right connection happens faster, smarter, and
              with more confidence than was ever before possible.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Faster Hiring', sub: 'AI reduces time-to-offer', color: '#00E5FF' },
              { label: 'Better Matches', sub: 'Precision over volume', color: '#d1bcff' },
              { label: 'Career Growth', sub: 'Upskilling + counseling', color: '#10b981' },
              { label: 'Full Pipeline', sub: 'End-to-end orchestration', color: '#f59e0b' },
            ].map(item => (
              <div
                key={item.label}
                className="p-4 rounded-2xl"
                style={{ background: '#1c2026', border: '1px solid rgba(255,255,255,0.05)' }}
              >
                <div className="w-2 h-2 rounded-full mb-3" style={{ backgroundColor: item.color }} />
                <p className="text-sm font-semibold text-white mb-0.5">{item.label}</p>
                <p className="text-xs text-white/40">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Founder ── */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-8">Founder</p>
          <div
            className="rounded-2xl p-8 sm:p-10 relative overflow-hidden"
            style={{ background: '#1c2026', border: '1px solid rgba(0,229,255,0.1)' }}
          >
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-5 pointer-events-none" style={{ background: '#00E5FF' }} />
            <div className="relative flex flex-col sm:flex-row gap-8 items-start">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-2xl font-extrabold"
                  style={{ background: 'linear-gradient(135deg, rgba(0,229,255,0.2), rgba(112,0,255,0.2))', border: '2px solid rgba(0,229,255,0.3)', color: '#00E5FF' }}
                >
                  R
                </div>
              </div>
              {/* Content */}
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h3 className="text-xl sm:text-2xl font-bold text-white">The OpenHire Team</h3>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-semibold"
                    style={{ background: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}
                  >
                    Founding Team
                  </span>
                </div>
                <p className="text-sm text-white/50 mb-4">Building in stealth → Beta launched 2025</p>
                <p className="text-white/70 leading-relaxed mb-4">
                  OpenHire was founded by operators who lived inside broken hiring processes — on both sides of the table.
                  We saw firsthand how much potential was wasted: qualified candidates overlooked because of ATS filters,
                  recruiters spending 70% of their time on tasks that should have been automated, and companies losing
                  top talent to slower-moving competitors.
                </p>
                <p className="text-white/70 leading-relaxed">
                  We didn&apos;t build OpenHire to be another job board. We built it to be the intelligence layer that makes
                  every hiring decision faster, smarter, and more human — simultaneously. This is an operational system,
                  not just a software product.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="py-16 px-4" style={{ background: 'rgba(255,255,255,0.015)' }}>
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-3">What We Stand For</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-10">Our Core Values</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {values.map(({ icon: Icon, title, desc, color }) => (
              <div
                key={title}
                className="flex gap-4 p-5 rounded-2xl"
                style={{ background: '#1c2026', border: '1px solid rgba(255,255,255,0.05)' }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${color}15`, border: `1px solid ${color}25` }}
                >
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <div>
                  <p className="font-semibold text-white mb-1.5">{title}</p>
                  <p className="text-sm text-white/50 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Milestones ── */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-3">Timeline</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-10">How We Got Here</h2>
          <div className="relative">
            {/* Vertical line */}
            <div
              className="absolute left-5 top-0 bottom-0 w-px hidden sm:block"
              style={{ background: 'linear-gradient(to bottom, rgba(0,229,255,0.3), rgba(0,229,255,0.05))' }}
            />
            <div className="space-y-6">
              {milestones.map((m, idx) => (
                <div key={idx} className="flex gap-6 items-start">
                  {/* Dot */}
                  <div className="hidden sm:flex flex-col items-center flex-shrink-0 relative z-10">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ background: '#1c2026', border: '2px solid rgba(0,229,255,0.4)', color: '#00E5FF' }}
                    >
                      {m.quarter}
                    </div>
                  </div>
                  {/* Card */}
                  <div
                    className="flex-1 p-5 rounded-2xl"
                    style={{ background: '#1c2026', border: '1px solid rgba(255,255,255,0.05)' }}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}
                      >
                        {m.year} · {m.quarter}
                      </span>
                    </div>
                    <p className="font-semibold text-white mb-1">{m.title}</p>
                    <p className="text-sm text-white/50 leading-relaxed">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Team Note ── */}
      <section className="py-16 px-4" style={{ background: 'rgba(255,255,255,0.015)' }}>
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-3">The Team</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-6">Small. Focused. Obsessed.</h2>
          <p className="text-white/60 leading-relaxed max-w-2xl mb-6">
            OpenHire is currently a lean founding team of engineers, product designers, and domain experts in recruitment.
            We operate with the discipline of a Series B company and the speed of a two-person startup. Every decision
            traces back to one question: does this make hiring better for the people going through it?
          </p>
          <p className="text-white/60 leading-relaxed max-w-2xl">
            We believe the best teams are built by people who have been through the frustration they&apos;re solving.
            That lived experience is embedded into every design decision, every algorithm, and every line of code on this platform.
          </p>
        </div>
      </section>

      {/* ── We're Hiring CTA ── */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div
            className="rounded-2xl p-10 sm:p-14 relative overflow-hidden text-center"
            style={{ background: 'linear-gradient(135deg, #0d1a24 0%, #0a1f2e 50%, #0a0e14 100%)', border: '1px solid rgba(0,229,255,0.15)' }}
          >
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, #00E5FF, transparent 70%)' }} />
            <div className="relative">
              <div
                className="w-14 h-14 rounded-2xl mx-auto mb-5 flex items-center justify-center"
                style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.25)' }}
              >
                <Rocket className="w-6 h-6" style={{ color: '#00E5FF' }} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">We&apos;re Hiring</h2>
              <p className="text-white/60 max-w-lg mx-auto mb-8 leading-relaxed">
                We&apos;re building one of the most ambitious platforms in the future-of-work space. If you&apos;re an engineer,
                product designer, or AI specialist who wants to work on problems that actually matter — we want to meet you.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
                >
                  Get in Touch <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-colors"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#dfe2eb' }}
                >
                  Browse Open Roles
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
