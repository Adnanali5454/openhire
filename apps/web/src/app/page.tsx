'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight, CheckCircle, BarChart3, Zap, Brain, Workflow,
  Users, TrendingUp, BookOpen, Shield, Star,
  Menu, X, ShoppingCart
} from 'lucide-react';
import { OpenHireLogo } from '@/components/ui/logo';

const NAV_LINKS = [
  { label: 'Features', href: '/features' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Blog', href: '/blog' },
  { label: 'Jobs', href: '/jobs' },
];

/* ─── Navbar ───────────────────────────────────────────────────── */
function LandingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#0a0e14]/95 backdrop-blur-md border-b border-white/5' : ''}`}>
      {/* Protocol banner */}
      <div className="text-center py-1.5 text-[11px] font-label tracking-widest uppercase" style={{ background: 'rgba(0,229,255,0.08)', color: '#00E5FF', borderBottom: '1px solid rgba(0,229,255,0.1)' }}>
        <span className="inline-flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-pulse" />
          🚀 Now in Beta — Sign up free and get 30 days of Pro.
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        {/* Logo */}
        <Link href="/" className="flex items-center flex-shrink-0">
          <OpenHireLogo height={30} />
        </Link>

        {/* Center nav links */}
        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="text-sm font-medium font-label text-white/60 hover:text-white transition-colors"
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/sign-in" className="text-white/70 hover:text-white text-sm font-label transition-colors">
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="px-4 py-2 rounded-lg text-sm font-bold font-label text-[#001f24] transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)' }}
          >
            Get Started
          </Link>
        </div>

        <button className="md:hidden text-white" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#0a0e14] px-4 pb-4 space-y-1 pt-3">
          {NAV_LINKS.map(({ label, href }) => (
            <Link key={label} href={href} className="block py-2 text-white/70 hover:text-white text-sm font-label" onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <div className="border-t border-white/10 pt-3 mt-2 space-y-2">
            <Link href="/sign-up?role=seeker" className="block py-2 text-white/70 hover:text-white text-sm font-label" onClick={() => setOpen(false)}>I&apos;m a Job Seeker</Link>
            <Link href="/sign-up?role=recruiter" className="block py-2 text-white/70 hover:text-white text-sm font-label" onClick={() => setOpen(false)}>I&apos;m a Recruiter</Link>
            <Link href="/sign-up?role=coach" className="block py-2 text-white/70 hover:text-white text-sm font-label" onClick={() => setOpen(false)}>I&apos;m a Career Coach</Link>
          </div>
          <div className="flex gap-3 pt-2">
            <Link href="/sign-in" className="flex-1 py-2.5 text-center border border-white/20 rounded-lg text-sm text-white font-label" onClick={() => setOpen(false)}>Sign In</Link>
            <Link href="/sign-up" className="flex-1 py-2.5 text-center rounded-lg text-sm font-bold font-label text-[#001f24]" style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)' }} onClick={() => setOpen(false)}>Get Started</Link>
          </div>
        </div>
      )}
    </nav>
  );
}

/* ─── Dashboard Mockup ──────────────────────────────────────────── */
function DashboardMockup() {
  return (
    <div className="relative w-full max-w-2xl mx-auto mt-10 px-4">
      {/* Window chrome */}
      <div className="rounded-2xl overflow-hidden border border-white/10" style={{ background: '#1c2026', boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 60px rgba(0,229,255,0.05)' }}>
        {/* Title bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5" style={{ background: '#262a31' }}>
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-[11px] text-white/40 font-label">OpenHire System — Active</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-full bg-[#00E5FF]/40" />
            <div className="w-3 h-3 rounded-full bg-white/10" />
          </div>
        </div>
        {/* Content */}
        <div className="flex" style={{ minHeight: '220px' }}>
          {/* Mini sidebar */}
          <div className="w-40 border-r border-white/5 p-3 space-y-1 hidden sm:block flex-shrink-0" style={{ background: '#181c22' }}>
            {[
              { label: 'Dashboard', active: true },
              { label: 'Pipeline' },
              { label: 'Candidates' },
              { label: 'Analytics' },
            ].map(item => (
              <div key={item.label} className={`px-2.5 py-1.5 rounded-lg text-xs font-label flex items-center gap-2 ${item.active ? 'text-[#00E5FF] bg-[#00E5FF]/10' : 'text-white/40'}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${item.active ? 'bg-[#00E5FF]' : 'bg-white/20'}`} />
                {item.label}
              </div>
            ))}
            <div className="pt-3 space-y-2">
              <div className="text-[10px] text-white/30 font-label uppercase tracking-wider px-2">OpenHire</div>
              <div className="px-2.5 py-1.5 rounded-lg text-xs font-label text-[#d1bcff] bg-[#7000ff]/10 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#d1bcff]" />AI Engine
              </div>
            </div>
          </div>
          {/* Main content */}
          <div className="flex-1 p-4">
            {/* KPI row */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { label: 'Placements', value: '94', color: '#00E5FF' },
                { label: 'Candidates', value: '2.4k', color: '#d1bcff' },
                { label: 'Match Rate', value: '98%', color: '#4ade80' },
              ].map(kpi => (
                <div key={kpi.label} className="rounded-xl p-2.5" style={{ background: '#262a31' }}>
                  <div className="text-xs font-bold" style={{ color: kpi.color }}>{kpi.value}</div>
                  <div className="text-[10px] text-white/40 font-label mt-0.5">{kpi.label}</div>
                </div>
              ))}
            </div>
            {/* Chart bars */}
            <div className="rounded-xl p-3 mb-3" style={{ background: '#262a31' }}>
              <div className="text-[10px] text-white/40 font-label mb-2">Hiring Pipeline</div>
              <div className="flex items-end gap-1 h-16">
                {[80, 55, 90, 40, 70, 95, 60].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t" style={{
                    height: `${h}%`,
                    background: i === 5 ? 'linear-gradient(to top, #00E5FF, rgba(0,229,255,0.4))' : 'linear-gradient(to top, rgba(0,229,255,0.25), rgba(0,229,255,0.05))'
                  }} />
                ))}
              </div>
            </div>
            {/* OpenHire matches */}
            <div className="space-y-1.5">
              {[
                { name: 'Alex Rivera', role: 'Senior PM', match: 97 },
                { name: 'Jordan Spires', role: 'UX Lead', match: 94 },
              ].map(c => (
                <div key={c.name} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg" style={{ background: '#1c2026', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#00E5FF]/30 to-[#7000ff]/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-[9px] font-bold text-white">{c.name[0]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-semibold text-white truncate">{c.name}</div>
                    <div className="text-[9px] text-white/40">{c.role}</div>
                  </div>
                  <span className="text-[10px] font-bold text-[#00E5FF] flex-shrink-0">{c.match}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Glow */}
      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-3/4 h-20 rounded-full blur-3xl opacity-20" style={{ background: 'radial-gradient(ellipse, #00E5FF, transparent)' }} />
    </div>
  );
}

/* ─── Page ──────────────────────────────────────────────────────── */
export default function Home() {
  return (
    <div className="min-h-screen" style={{ background: '#0a0e14', color: '#dfe2eb' }}>
      <LandingNav />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative pt-28 pb-16 px-4 overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-96 blur-3xl opacity-10 pointer-events-none" style={{ background: 'radial-gradient(ellipse at top, #00E5FF, #7000ff, transparent)' }} />

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-label mb-6" style={{ background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.15)', color: '#00E5FF' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-pulse" />
            AI-Powered Talent Intelligence Platform
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold font-headline leading-tight mb-5">
            Recruitment{' '}
            <span style={{ background: 'linear-gradient(135deg, #00E5FF 0%, #00b8cc 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Redefined.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-white/60 max-w-xl mx-auto mb-8 leading-relaxed">
            Unleashing End-to-End Hiring Mastery through<br className="hidden sm:block" />
            OpenHire&apos;s predictive intelligence.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
            <Link
              href="/sign-up?role=recruiter"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold font-label text-sm transition-all hover:scale-105 text-center"
              style={{ background: 'rgba(0,229,255,0.12)', border: '1.5px solid #00E5FF', color: '#00E5FF' }}
            >
              Hire Candidates
            </Link>
            <Link
              href="/sign-up?role=seeker"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold font-label text-sm transition-all hover:scale-105 text-center"
              style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
            >
              Get Hired
            </Link>
          </div>

          <DashboardMockup />
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────── */}
      <section className="py-12 px-4" style={{ borderTop: '1px solid rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="max-w-3xl mx-auto">
          <p className="text-center text-[10px] font-label uppercase tracking-widest text-white/25 mb-5">Our target milestones — growing every day</p>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { value: '1K+', label: 'Companies Hiring' },
              { value: '25K+', label: 'Active Job Seekers' },
              { value: '5K+', label: 'New Openings Everyday' },
            ].map(stat => (
              <div key={stat.label}>
                <p className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-headline" style={{ background: 'linear-gradient(135deg, #00E5FF, #9cf0ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-white/40 font-label uppercase tracking-wider mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Empower Job Seekers ────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          {/* Left */}
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-label uppercase tracking-widest mb-4" style={{ background: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}>
              Elevate Your Career
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-headline leading-tight mb-8">
              Empowering{' '}
              <em className="not-italic" style={{ background: 'linear-gradient(135deg, #00E5FF, #9cf0ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Job Seekers
              </em>{' '}
              to lead.
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: CheckCircle, title: 'Application Tracking', desc: 'Never lose sight of an opportunity with our intelligent dashboard.' },
                { icon: TrendingUp, title: 'Up Skill', desc: 'AI-recommended paths to master the tools of tomorrow.' },
                { icon: Users, title: 'Career Counselling', desc: 'Direct access to vetted mentors and AI guidance.' },
                { icon: Shield, title: 'ATS-Friendly Builder', desc: 'Dynamic resumes optimised for every algorithm.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="p-4 rounded-2xl border transition-all hover:border-[#00E5FF]/20" style={{ background: '#1c2026', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <Icon className="w-5 h-5 mb-2.5" style={{ color: '#00E5FF' }} />
                  <p className="text-sm font-semibold text-white mb-1">{title}</p>
                  <p className="text-xs text-white/50 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Photo card */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden aspect-[4/5] max-w-sm mx-auto md:mx-0 md:ml-auto" style={{ background: 'linear-gradient(135deg, #1c2026, #262a31)', border: '1px solid rgba(255,255,255,0.06)' }}>
              {/* Simulated photo with gradient */}
              <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #0a2040 40%, #0a1428 100%)' }} />
              {/* Person silhouette accent */}
              <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <div className="w-32 h-32 rounded-full" style={{ background: 'radial-gradient(circle, #00E5FF, transparent)' }} />
              </div>
              {/* Grid decoration */}
              <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(rgba(0,229,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,255,0.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
                <div className="w-20 h-20 rounded-full mb-4 flex items-center justify-center text-3xl font-bold font-headline" style={{ background: 'linear-gradient(135deg, rgba(0,229,255,0.2), rgba(112,0,255,0.2))', border: '2px solid rgba(0,229,255,0.3)', color: '#00E5FF' }}>
                  AR
                </div>
                <p className="text-white font-semibold font-headline text-center">Anita Ray</p>
                <p className="text-white/50 text-xs font-label text-center mt-1">Senior UI Designer @ PixelWave</p>
                <div className="flex gap-1 mt-3">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-[#00E5FF] text-[#00E5FF]" />)}
                </div>
                <p className="text-white/40 text-xs text-center mt-3 italic">&ldquo;Found my dream role in 2 weeks.&rdquo;</p>
              </div>
              {/* Name badge */}
              <div className="absolute bottom-4 left-4 right-4 p-3 rounded-xl" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', border: '1px solid rgba(0,229,255,0.15)' }}>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
                  <span className="text-xs text-white/70 font-label">Placed via OpenHire Match · 97% fit</span>
                </div>
              </div>
            </div>
            {/* Glow */}
            <div className="absolute -bottom-8 -right-8 w-48 h-48 rounded-full blur-3xl opacity-10" style={{ background: '#00E5FF' }} />
          </div>
        </div>
      </section>

      {/* ── Master High-Speed Hiring ───────────────────────────── */}
      <section className="py-16 sm:py-24 px-4" style={{ background: 'rgba(255,255,255,0.015)' }}>
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          {/* Left — Recruiter mockup */}
          <div className="relative order-2 md:order-1">
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3]" style={{ background: 'linear-gradient(135deg, #0a0e14, #1c2026)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(rgba(209,188,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(209,188,255,0.3) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
              <div className="absolute inset-0 p-6 flex flex-col gap-3">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-2">
                  {[['340', 'Sourced'], ['87', 'Interview'], ['11', 'Offers']].map(([v, l]) => (
                    <div key={l} className="rounded-xl p-2.5 text-center" style={{ background: '#262a31' }}>
                      <div className="text-sm font-bold text-[#d1bcff]">{v}</div>
                      <div className="text-[10px] text-white/40 font-label">{l}</div>
                    </div>
                  ))}
                </div>
                {/* Mini kanban */}
                <div className="flex gap-2 flex-1">
                  {['Applied', 'Screen', 'Interview', 'Offer'].map((stage, i) => (
                    <div key={stage} className="flex-1 rounded-xl p-2" style={{ background: '#1c2026', border: '1px solid rgba(255,255,255,0.04)' }}>
                      <div className="text-[9px] text-white/40 font-label mb-1.5 uppercase">{stage}</div>
                      {[...Array(i === 0 ? 3 : i === 1 ? 2 : i === 2 ? 2 : 1)].map((_, j) => (
                        <div key={j} className="h-8 rounded-lg mb-1.5 flex items-center px-1.5 gap-1" style={{ background: '#262a31' }}>
                          <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ background: `hsl(${(i * 60 + j * 30) % 360}, 60%, 60%)`, opacity: 0.7 }} />
                          <div className="h-1.5 flex-1 rounded" style={{ background: 'rgba(255,255,255,0.1)' }} />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* Badge */}
            <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-label" style={{ background: 'rgba(0,229,255,0.15)', border: '1px solid rgba(0,229,255,0.3)', color: '#00E5FF' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-pulse" />
              OpenHire Pulse: High Demand
            </div>
          </div>

          {/* Right */}
          <div className="order-1 md:order-2">
            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-label uppercase tracking-widest mb-4" style={{ background: 'rgba(112,0,255,0.15)', color: '#d1bcff', border: '1px solid rgba(112,0,255,0.3)' }}>
              Build Your Team
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-headline leading-tight mb-8">
              Master the art of{' '}
              <em style={{ fontStyle: 'italic', background: 'linear-gradient(135deg, #ff6eb4, #d1bcff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                High-Speed Hiring.
              </em>
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: BarChart3, title: 'Hiring Analysis', desc: 'Deep metrics to optimise your talent acquisition funnel.' },
                { icon: Brain, title: 'IntelliATS', desc: 'A seamless, native experience for candidate management.' },
                { icon: Zap, title: 'Advanced Matching', desc: 'Neural algorithms that facilitate the perfect fit.' },
                { icon: Workflow, title: 'Work Flow Automation', desc: 'Automate the routine; focus on the human connection.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="p-4 rounded-2xl border transition-all hover:border-[#d1bcff]/20" style={{ background: '#1c2026', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <Icon className="w-5 h-5 mb-2.5" style={{ color: '#d1bcff' }} />
                  <p className="text-sm font-semibold text-white mb-1">{title}</p>
                  <p className="text-xs text-white/50 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Expert Mentorship ──────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-label uppercase tracking-widest mb-5" style={{ background: 'rgba(255,182,193,0.08)', color: '#ff9eb5', border: '1px solid rgba(255,182,193,0.15)' }}>
            Expert Mentorship
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-headline leading-tight mb-10 max-w-xl">
            Architecting the{' '}
            <em style={{ fontStyle: 'italic', background: 'linear-gradient(135deg, #00E5FF, #d1bcff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Next Generation.
            </em>
          </h2>
          <div className="grid sm:grid-cols-2 gap-4 max-w-2xl">
            {[
              {
                icon: Users,
                title: 'Mentee Management',
                desc: 'Streamlined tracking of progress, milestones, and session history for every talent you nurture.',
                color: '#00E5FF',
              },
              {
                icon: BarChart3,
                title: 'Interaction Analytics',
                desc: 'Quantifiable insights into mentee engagement and career trajectory post-mentorship.',
                color: '#d1bcff',
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="flex gap-4 p-5 rounded-2xl" style={{ background: '#1c2026', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <div>
                  <p className="font-semibold text-white mb-1">{title}</p>
                  <p className="text-sm text-white/50 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── OpenHire Marketplace ─────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4" style={{ background: 'rgba(255,255,255,0.015)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-headline text-white">OpenHire Marketplace</h2>
              <p className="text-white/50 text-sm mt-1">Access elite certifications and specialised courses curated by our industry partners.</p>
            </div>
            <Link href="/sign-up" className="flex-shrink-0 flex items-center gap-1 text-sm font-label text-[#00E5FF] hover:gap-2 transition-all">
              View All Partners <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { category: 'TechMorph', title: 'Neural Engineering Masterclass', desc: 'Understand the autonomous time-to-hire with predictive AI systems and neural networks.', price: '$299', image: 'from-blue-900 to-indigo-900' },
              { category: 'Berkshire Institute', title: 'Spatial UI & Future Systems', desc: 'Design blueprints for the next generation of spatial computing devices.', price: '$169', image: 'from-purple-900 to-blue-900' },
              { category: 'CourseFlare', title: 'Algorithmic Talent Growth', desc: 'Scale your personal brand using data-driven visibility strategies.', price: '$148', image: 'from-cyan-900 to-teal-900' },
            ].map(course => (
              <div key={course.title} className="rounded-2xl overflow-hidden opacity-80" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
                {/* Thumbnail */}
                <div className={`h-36 bg-gradient-to-br ${course.image} relative flex items-center justify-center`}>
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(0,229,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,255,0.2) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                  <BookOpen className="w-10 h-10 text-white/30" />
                  <span className="absolute top-3 left-3 text-[10px] font-label uppercase tracking-wider text-white/60 bg-black/30 px-2 py-0.5 rounded">
                    {course.category}
                  </span>
                  {/* Beta badge */}
                  <span className="absolute top-3 right-3 text-[10px] font-bold font-label uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,229,255,0.9)', color: '#001f24' }}>
                    Beta
                  </span>
                </div>
                {/* Info */}
                <div className="p-4" style={{ background: '#1c2026' }}>
                  <p className="font-semibold text-white text-sm mb-1 line-clamp-2 font-headline">{course.title}</p>
                  <p className="text-xs text-white/40 mb-3 line-clamp-2 leading-relaxed">{course.desc}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white/30">{course.price}</span>
                    <button disabled className="w-7 h-7 rounded-lg flex items-center justify-center opacity-30 cursor-not-allowed" style={{ background: 'rgba(0,229,255,0.1)' }}>
                      <ShoppingCart className="w-3.5 h-3.5 text-[#00E5FF]" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Success Stories ────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-headline text-white mb-4">Success Stories</h2>
          <p className="text-white/50 text-sm mb-10 max-w-lg mx-auto">We&apos;re just getting started — and so are the careers we&apos;ll help shape.</p>
          <div className="rounded-2xl p-10 sm:p-14 relative overflow-hidden" style={{ background: '#1c2026', border: '1px solid rgba(0,229,255,0.1)' }}>
            {/* Background glow */}
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, #00E5FF, transparent 70%)' }} />
            <div className="relative">
              <div className="flex justify-center gap-1 mb-5">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-[#00E5FF] text-[#00E5FF]" />)}
              </div>
              <p className="text-lg sm:text-xl font-headline text-white/80 leading-relaxed mb-6 max-w-xl mx-auto">
                &ldquo;Be one of our first success stories. Join during beta and help shape the platform that will define the future of hiring.&rdquo;
              </p>
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold font-label text-sm transition-all hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
              >
                Join the Beta <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="border-t px-4 py-12" style={{ borderColor: 'rgba(255,255,255,0.06)', background: '#0a0e14' }}>
        <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-1">
            <div className="mb-3">
              <OpenHireLogo height={28} />
            </div>
            <p className="text-xs text-white/40 leading-relaxed max-w-xs">
              The autonomous engine driving the future of human connections.
            </p>
          </div>
          {/* Product */}
          <div>
            <p className="text-xs font-semibold font-label uppercase tracking-wider text-white/60 mb-3">Product</p>
            <ul className="space-y-2">
              <li><Link href="/features" className="text-xs text-white/40 hover:text-white transition-colors">Features</Link></li>
              <li><Link href="/pricing" className="text-xs text-white/40 hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/blog" className="text-xs text-white/40 hover:text-white transition-colors">Blog</Link></li>
              <li><Link href="/jobs" className="text-xs text-white/40 hover:text-white transition-colors">Browse Jobs</Link></li>
              <li><Link href="/companies" className="text-xs text-white/40 hover:text-white transition-colors">Browse Companies</Link></li>
            </ul>
          </div>
          {/* Company */}
          <div>
            <p className="text-xs font-semibold font-label uppercase tracking-wider text-white/60 mb-3">Company</p>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-xs text-white/40 hover:text-white transition-colors">About</Link></li>
              <li><Link href="/contact" className="text-xs text-white/40 hover:text-white transition-colors">Contact</Link></li>
              <li><Link href="/privacy" className="text-xs text-white/40 hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-xs text-white/40 hover:text-white transition-colors">Terms</Link></li>
            </ul>
          </div>
          {/* Contact */}
          <div>
            <p className="text-xs font-semibold font-label uppercase tracking-wider text-white/60 mb-3">Contact</p>
            <ul className="space-y-2">
              <li><a href="mailto:support@example.com" className="text-xs text-white/40 hover:text-white transition-colors">support@example.com</a></li>
              <li><Link href="/contact" className="text-xs text-white/40 hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-3" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          <p className="text-xs text-white/25">&copy; {new Date().getFullYear()} OpenHire. All rights reserved.</p>
          <p className="text-xs text-white/25">Built with OpenHire AI Intelligence</p>
        </div>
      </footer>
    </div>
  );
}
