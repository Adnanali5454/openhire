'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp, Check, Play, Lock, Trophy, Flame,
  BadgeCheck, Users, CalendarCheck, DollarSign, Star,
} from 'lucide-react';
import { counselingApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getFirstName(fullName?: string | null): string {
  if (!fullName) return 'Counselor';
  return fullName.split(' ')[0];
}

function fmt(n: number | undefined | null, prefix = ''): string {
  if (n == null) return '—';
  return `${prefix}${n.toLocaleString()}`;
}

// ─── Static but themed achievements (counselor-side gamification) ─────────────
const achievements = [
  { icon: Trophy,     label: 'Top Rated',    color: '#f59e0b', bg: 'rgba(245,158,11,0.2)',  locked: false },
  { icon: Flame,      label: 'Active Week',  color: '#f97316', bg: 'rgba(249,115,22,0.2)',  locked: false },
  { icon: BadgeCheck, label: 'Verified',     color: '#00E5FF', bg: 'rgba(0,229,255,0.2)',   locked: false },
  { icon: Lock,       label: '???',          color: '#475569', bg: 'rgba(71,85,105,0.2)',   locked: true  },
];

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function StatSkeleton() {
  return (
    <div className="px-3 md:px-5 py-2 md:py-3 rounded-2xl border border-white/5 text-center flex-1 min-w-0 animate-pulse" style={{ backgroundColor: '#1c2026' }}>
      <div className="h-2.5 w-20 bg-white/10 rounded mx-auto mb-2" />
      <div className="h-7 w-16 bg-white/10 rounded mx-auto" />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CounselorDashboardPage() {
  const { user } = useAuth();

  const { data: profileData, isLoading: profileLoading, isError: profileError } = useQuery({
    queryKey: ['counselor-profile'],
    queryFn: () => counselingApi.getCounselorProfile().then((r) => r.data),
    staleTime: 120_000,
  });

  const { data: earningsData, isLoading: earningsLoading, isError: earningsError } = useQuery({
    queryKey: ['counselor-earnings'],
    queryFn: () => counselingApi.getEarnings().then((r) => r.data),
    staleTime: 120_000,
  });

  const { data: sessionsData } = useQuery({
    queryKey: ['counselor-sessions-all'],
    queryFn: () => counselingApi.getSessions({}).then((r) => r.data),
    staleTime: 60_000,
  });

  // Normalize data
  const profile: any = (profileData as any)?.counselor ?? (profileData as any)?.profile ?? profileData ?? {};
  const earnings: any = (earningsData as any)?.earnings ?? earningsData ?? {};
  const sessions: any[] = Array.isArray(sessionsData)
    ? sessionsData
    : Array.isArray((sessionsData as any)?.sessions)
    ? (sessionsData as any).sessions
    : [];

  const displayName = profile?.name ?? (user as any)?.name ?? user?.email ?? 'Counselor';
  const firstName = getFirstName(displayName);
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter((s: any) =>
    ['completed', 'done', 'finished'].includes(s.status?.toLowerCase() ?? '')
  ).length;
  const rating = profile?.rating ?? profile?.averageRating ?? earnings?.averageRating ?? null;
  const thisMonthEarnings =
    earnings?.thisMonth ?? earnings?.currentMonth ?? earnings?.monthly ?? null;

  // Unique mentees
  const uniqueMenteeIds = new Set(
    sessions.map((s: any) => s.jobSeekerId ?? s.clientId ?? s.userId).filter(Boolean)
  );
  const activeMentees = uniqueMenteeIds.size;

  const isLoading = profileLoading || earningsLoading;

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      {/* Error banner */}
      {(profileError || earningsError) && (
        <div className="rounded-xl p-3 mb-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20">
          Some data couldn&apos;t be loaded. Please refresh.
        </div>
      )}

      {/* Header */}
      <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h2 className="text-2xl md:text-4xl font-bold font-headline text-white tracking-tight">
            Welcome back, <span style={{ color: '#00E5FF' }}>{firstName}</span>
          </h2>
          <p className="text-slate-400 mt-2 font-label">
            {profile?.title ?? profile?.specialty ?? 'Career Counselor'} ·{' '}
            {isLoading ? (
              <span className="inline-block h-3 w-24 bg-white/10 rounded animate-pulse align-middle" />
            ) : (
              <span className="font-semibold" style={{ color: '#00E5FF' }}>
                {activeMentees} active mentee{activeMentees !== 1 ? 's' : ''}
              </span>
            )}
          </p>
        </div>

        {/* Stat pills */}
        <div className="flex gap-2 md:gap-4 flex-wrap">
          {isLoading ? (
            <><StatSkeleton /><StatSkeleton /><StatSkeleton /></>
          ) : (
            <>
              <div className="px-3 md:px-5 py-2 md:py-3 rounded-2xl border text-center flex-1 min-w-0" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(249,115,22,0.2)' }}>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-label">Sessions Done</p>
                <p className="text-xl md:text-2xl font-bold font-headline text-orange-400">{completedSessions}</p>
              </div>
              <div className="px-3 md:px-5 py-2 md:py-3 rounded-2xl border text-center flex-1 min-w-0" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.05)' }}>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-label">Total Sessions</p>
                <p className="text-xl md:text-2xl font-bold font-headline" style={{ color: '#d1bcff' }}>{totalSessions}</p>
              </div>
              {rating != null && (
                <div className="px-3 md:px-5 py-2 md:py-3 rounded-2xl border text-center flex-1 min-w-0" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(0,229,255,0.2)' }}>
                  <p className="text-xs text-slate-500 uppercase tracking-widest font-label">Rating</p>
                  <p className="text-xl md:text-2xl font-bold font-headline" style={{ color: '#00E5FF' }}>⭐ {Number(rating).toFixed(1)}</p>
                </div>
              )}
              {thisMonthEarnings != null && (
                <div className="px-3 md:px-5 py-2 md:py-3 rounded-2xl border text-center flex-1 min-w-0" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(16,185,129,0.2)' }}>
                  <p className="text-xs text-slate-500 uppercase tracking-widest font-label">This Month</p>
                  <p className="text-xl md:text-2xl font-bold font-headline text-emerald-400">{fmt(thisMonthEarnings, '$')}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        {/* Quick stats panel */}
        <section className="col-span-1 lg:col-span-8 rounded-3xl p-5 md:p-8 border border-white/5" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline text-xl font-semibold text-white">Session Overview</h3>
            <span className="bg-[#00E5FF]/15 text-[#00E5FF] px-2.5 py-0.5 rounded-full text-xs font-medium">Live Data</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Sessions',     value: totalSessions,      icon: CalendarCheck, color: '#00E5FF' },
              { label: 'Completed',          value: completedSessions,  icon: Check,         color: '#10b981' },
              { label: 'Active Mentees',     value: activeMentees,      icon: Users,         color: '#d1bcff' },
              { label: 'Avg Rating',         value: rating ? Number(rating).toFixed(1) : '—', icon: Star, color: '#f59e0b' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: '#0a0e14' }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: `${color}20` }}>
                  <Icon size={15} style={{ color }} />
                </div>
                {isLoading ? (
                  <div className="h-6 w-12 bg-white/10 rounded animate-pulse mb-1" />
                ) : (
                  <p className="text-xl font-bold font-headline text-white">{value}</p>
                )}
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          {/* Recent sessions summary */}
          {sessions.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Recent Sessions</h4>
              <div className="space-y-2">
                {sessions.slice(0, 4).map((s: any) => {
                  const name = s.jobSeekerName ?? s.clientName ?? s.userName ?? 'Client';
                  const date = s.scheduledAt ?? s.sessionDate ?? s.date;
                  const status = s.status ?? 'pending';
                  const statusColors: Record<string, string> = {
                    completed: '#10b981', scheduled: '#00E5FF', pending: '#f59e0b', cancelled: '#ef4444',
                  };
                  const statusColor = statusColors[status.toLowerCase()] ?? '#64748b';
                  return (
                    <div key={s.id} className="flex items-center justify-between py-2.5 px-4 rounded-xl" style={{ backgroundColor: '#0a0e14' }}>
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
                          {name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-white">{name}</p>
                          <p className="text-xs text-slate-500">{date ? new Date(date).toLocaleDateString() : 'Date TBD'}</p>
                        </div>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium" style={{ backgroundColor: `${statusColor}20`, color: statusColor }}>
                        {status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Right column */}
        <div className="col-span-1 lg:col-span-4 space-y-4">
          {/* Profile card */}
          <section className="rounded-3xl p-6 border border-white/5" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold" style={{ backgroundColor: 'rgba(209,188,255,0.15)', color: '#d1bcff' }}>
                {isLoading ? '?' : getFirstName(displayName).charAt(0)}
              </div>
              <div>
                {isLoading ? (
                  <>
                    <div className="h-3.5 w-28 bg-white/10 rounded mb-1.5 animate-pulse" />
                    <div className="h-2.5 w-20 bg-white/5 rounded animate-pulse" />
                  </>
                ) : (
                  <>
                    <p className="text-sm font-bold text-white">{displayName}</p>
                    <p className="text-xs text-slate-400">{profile?.title ?? profile?.specialty ?? 'Career Counselor'}</p>
                  </>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <a href="/counselor/profile" className="flex-1 text-sm py-2.5 rounded-xl font-bold text-center transition-opacity hover:opacity-90" style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}>
                Edit Profile
              </a>
              <a href="/counselor/sessions" className="px-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:border-white/30 transition-all text-xs flex items-center">
                Sessions
              </a>
            </div>
          </section>

          {/* Achievements */}
          <section className="rounded-3xl p-6 border border-white/5" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
            <h4 className="font-headline font-semibold text-white text-sm mb-4">Achievements</h4>
            <div className="grid grid-cols-4 gap-2">
              {achievements.map((a) => {
                const Icon = a.icon;
                return (
                  <div key={a.label} className={`text-center cursor-pointer ${a.locked ? 'opacity-40' : ''}`}>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-1 border" style={{ backgroundColor: a.bg, borderColor: `${a.color}33` }}>
                      <Icon size={20} style={{ color: a.color }} />
                    </div>
                    <p className="text-xs text-slate-400">{a.label}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Earnings summary */}
      {!isLoading && thisMonthEarnings != null && (
        <div className="mt-6 rounded-3xl p-6 border border-white/5" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-headline text-lg font-semibold text-white">Earnings Snapshot</h3>
            <a href="/counselor/earnings" className="text-xs font-bold" style={{ color: '#00E5FF' }}>View Full Report →</a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { label: 'This Month', value: fmt(thisMonthEarnings, '$'), color: '#10b981' },
              { label: 'Total Earned', value: fmt(earnings?.total ?? earnings?.allTime ?? earnings?.lifetime, '$'), color: '#d1bcff' },
              { label: 'Pending Payout', value: fmt(earnings?.pending ?? earnings?.pendingPayout, '$'), color: '#f59e0b' },
            ].filter(item => item.value !== '—').map(({ label, value, color }) => (
              <div key={label} className="rounded-xl p-4" style={{ backgroundColor: '#0a0e14' }}>
                <p className="text-xs text-slate-500 mb-1">{label}</p>
                <p className="text-xl font-bold font-headline" style={{ color }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
