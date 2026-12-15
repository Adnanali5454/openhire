'use client';

import React, { useMemo } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle, TrendingUp, Video, FileText, Brain,
  BookOpen, BarChart3, CreditCard, Send, Users, Star,
} from 'lucide-react';
import { counselingApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  active:       { bg: 'rgba(0,229,255,0.1)',   text: '#00E5FF' },
  interviewing: { bg: 'rgba(209,188,255,0.1)', text: '#d1bcff' },
  flagged:      { bg: 'rgba(239,68,68,0.1)',   text: '#ef4444' },
  completed:    { bg: 'rgba(16,185,129,0.1)',  text: '#10b981' },
  pending:      { bg: 'rgba(245,158,11,0.1)',  text: '#f59e0b' },
  cancelled:    { bg: 'rgba(100,116,139,0.1)', text: '#64748b' },
};

const MENTEE_COLORS = ['#00E5FF', '#d1bcff', '#6ee7b7', '#fb923c', '#f472b6', '#a78bfa'];

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}
function getClientId(s: any) { return s.jobSeekerId ?? s.clientId ?? s.userId ?? ''; }
function getClientName(s: any) { return s.jobSeekerName ?? s.clientName ?? s.userName ?? 'Client'; }
function getSessionDate(s: any): Date | null {
  const raw = s.scheduledAt ?? s.sessionDate ?? s.date;
  if (!raw) return null;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
}
function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function MentorDashboardPage() {
  const router = useRouter();
  const { user } = useAuth();

  const { data: sessionsData, isLoading: sessionsLoading } = useQuery({
    queryKey: ['counselor-sessions-all'],
    queryFn: () => counselingApi.getSessions({}).then((r) => r.data),
    staleTime: 60_000,
  });

  const { data: earningsData, isLoading: earningsLoading } = useQuery({
    queryKey: ['counselor-earnings'],
    queryFn: () => counselingApi.getEarnings().then((r) => r.data),
    staleTime: 120_000,
  });

  const { data: profileData } = useQuery({
    queryKey: ['counselor-profile'],
    queryFn: () => counselingApi.getCounselorProfile().then((r) => r.data),
    staleTime: 120_000,
  });

  const isLoading = sessionsLoading || earningsLoading;

  // Normalize sessions
  const sessions: any[] = useMemo(() => {
    const raw = sessionsData;
    if (Array.isArray(raw)) return raw;
    if (Array.isArray((raw as any)?.sessions)) return (raw as any).sessions;
    if (Array.isArray((raw as any)?.data)) return (raw as any).data;
    return [];
  }, [sessionsData]);

  // Derive earnings
  const earnings: any = (earningsData as any)?.earnings ?? earningsData ?? {};
  const thisMonthEarnings = earnings?.thisMonth ?? earnings?.currentMonth ?? earnings?.monthly;
  const avgRating = ((profileData as any)?.counselor ?? (profileData as any)?.profile ?? profileData as any)?.rating
    ?? earnings?.averageRating ?? null;

  // Derive unique mentees
  const mentees = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const s of sessions) {
      const cid = getClientId(s);
      if (!cid) continue;
      if (!map.has(cid)) map.set(cid, []);
      map.get(cid)!.push(s);
    }
    return Array.from(map.entries()).map(([cid, sArr], idx) => {
      const first = sArr[0];
      const name = getClientName(first);
      const lastSessionDate = sArr
        .map(getSessionDate)
        .filter(Boolean)
        .sort((a: any, b: any) => b - a)[0] as Date | null;
      const statusStr = sArr.some((s: any) =>
        ['interview', 'interviewing'].some((kw) => s.status?.toLowerCase()?.includes(kw))
      ) ? 'interviewing' : 'active';
      return {
        id: cid, name, initials: getInitials(name),
        role: first.currentRole ?? 'Job Seeker',
        progress: Math.min(100, sArr.length * 12 + 20),
        lastSession: lastSessionDate ? timeAgo(lastSessionDate) : 'No date',
        status: statusStr,
        color: MENTEE_COLORS[idx % MENTEE_COLORS.length],
      };
    });
  }, [sessions]);

  // Today's sessions
  const today = new Date();
  const todaySessions = useMemo(() =>
    sessions.filter((s) => {
      const d = getSessionDate(s);
      if (!d) return false;
      return d.toDateString() === today.toDateString() ||
        (d > today && d.getTime() - today.getTime() < 86400000 * 2);
    }).sort((a, b) => {
      const da = getSessionDate(a), db = getSessionDate(b);
      return (da?.getTime() ?? 0) - (db?.getTime() ?? 0);
    }).slice(0, 3),
  [sessions]);

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3">
        <div>
          <h2 className="text-2xl md:text-4xl font-bold font-headline text-white tracking-tight">
            Mentee <span style={{ color: '#d1bcff' }}>Console</span>
          </h2>
          {isLoading ? (
            <div className="h-4 w-64 bg-white/10 rounded mt-2 animate-pulse" />
          ) : (
            <p className="text-slate-400 mt-2 font-label">
              Managing{' '}
              <span className="text-white font-semibold">{mentees.length} active mentee{mentees.length !== 1 ? 's' : ''}</span>
              {' '}· {sessions.length} total sessions logged
            </p>
          )}
        </div>
        <div className="flex gap-4 self-start sm:self-auto">
          {isLoading ? (
            <>
              <div className="px-5 py-3 rounded-2xl border border-white/5 w-28 h-16 animate-pulse" style={{ backgroundColor: '#1c2026' }} />
              <div className="px-5 py-3 rounded-2xl border border-white/5 w-28 h-16 animate-pulse" style={{ backgroundColor: '#1c2026' }} />
            </>
          ) : (
            <>
              {thisMonthEarnings != null && (
                <div className="px-5 py-3 rounded-2xl border text-center cursor-pointer" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(16,185,129,0.2)' }}>
                  <p className="text-xs text-slate-500 uppercase font-label">This Month</p>
                  <p className="text-2xl font-bold font-headline text-green-400">${Number(thisMonthEarnings).toLocaleString()}</p>
                </div>
              )}
              {avgRating != null && (
                <div className="px-5 py-3 rounded-2xl border text-center" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.05)' }}>
                  <p className="text-xs text-slate-500 uppercase font-label">Avg. Rating</p>
                  <p className="text-2xl font-bold font-headline text-yellow-400">★ {Number(avgRating).toFixed(1)}</p>
                </div>
              )}
              <div className="px-5 py-3 rounded-2xl border text-center" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(209,188,255,0.2)' }}>
                <p className="text-xs text-slate-500 uppercase font-label">Mentees</p>
                <p className="text-2xl font-bold font-headline" style={{ color: '#d1bcff' }}>{mentees.length}</p>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Session stats + AI insights */}
        <section className="col-span-1 lg:col-span-8 rounded-3xl p-5 md:p-8 border border-white/5" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline text-xl font-semibold text-white">Session Breakdown</h3>
            <span className="bg-[#00E5FF]/15 text-[#00E5FF] px-2.5 py-0.5 rounded-full text-xs font-medium">Live</span>
          </div>

          {/* Status breakdown bars */}
          {isLoading ? (
            <div className="space-y-3 mb-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-10 rounded-xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3 mb-6">
              {(['completed', 'scheduled', 'pending', 'cancelled'] as const).map((status) => {
                const count = sessions.filter((s: any) =>
                  s.status?.toLowerCase() === status
                ).length;
                if (count === 0) return null;
                const pct = sessions.length > 0 ? Math.round((count / sessions.length) * 100) : 0;
                const c = STATUS_COLORS[status] ?? { bg: 'rgba(100,116,139,0.1)', text: '#64748b' };
                return (
                  <div key={status} className="flex items-center gap-3">
                    <span className="text-xs w-20 capitalize" style={{ color: c.text }}>{status}</span>
                    <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: '#262a31' }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: c.text }} />
                    </div>
                    <span className="text-xs text-slate-400 w-10 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* AI Flagged Challenges */}
          <div>
            <h4 className="font-headline font-semibold text-white text-base mb-3 flex items-center gap-2">
              <Brain size={14} style={{ color: '#00E5FF' }} /> AI-Flagged Insights
            </h4>
            {mentees.filter((m) => m.status === 'interviewing').length > 0 ? (
              <div className="p-4 rounded-xl border flex items-center justify-between" style={{ borderColor: 'rgba(0,229,255,0.4)', backgroundColor: 'rgba(0,229,255,0.05)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(0,229,255,0.2)' }}>
                    <TrendingUp size={16} style={{ color: '#00E5FF' }} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      {mentees.filter((m) => m.status === 'interviewing').length} mentee{mentees.filter((m) => m.status === 'interviewing').length !== 1 ? 's' : ''} in interview process
                    </p>
                    <p className="text-xs text-slate-400">Review their readiness and confirm prep sessions</p>
                  </div>
                </div>
                <a href="/counselor/mentees" className="text-xs py-1.5 px-3 rounded-xl font-bold" style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}>View</a>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-white/5 text-center" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
                <p className="text-xs text-slate-500">No active flags at the moment. All mentees are on track.</p>
              </div>
            )}
          </div>
        </section>

        {/* Right column */}
        <div className="col-span-1 lg:col-span-4 space-y-5">
          {/* Upcoming Sessions */}
          <section className="rounded-3xl p-6 border border-white/5" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
            <div className="flex justify-between items-center mb-5">
              <h4 className="font-headline font-semibold text-white">Upcoming Sessions</h4>
              <a href="/counselor/sessions" className="text-xs font-bold" style={{ color: '#00E5FF' }}>All</a>
            </div>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(2)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-white/5 animate-pulse" />)}
              </div>
            ) : todaySessions.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">No upcoming sessions</p>
            ) : (
              <div className="space-y-4">
                {todaySessions.map((s: any, i: number) => {
                  const d = getSessionDate(s);
                  const name = getClientName(s);
                  const isFirst = i === 0;
                  return (
                    <div key={s.id} className={`relative pl-5 border-l ${isFirst ? '' : 'border-white/10'}`} style={isFirst ? { borderColor: 'rgba(0,229,255,0.3)' } : {}}>
                      {isFirst && (
                        <div className="absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#00E5FF', boxShadow: '0 0 8px rgba(0,229,255,0.5)' }} />
                      )}
                      <p className="text-xs font-bold mb-0.5 font-label" style={{ color: isFirst ? '#00E5FF' : '#64748b' }}>
                        {d ? d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase() + ' · ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBD'}
                      </p>
                      <p className={`text-sm font-bold ${isFirst ? 'text-white' : 'text-slate-300'}`}>{name}</p>
                      <p className="text-xs text-slate-500 mb-2">{s.sessionType ?? s.type ?? 'Session'} · {s.duration ?? 60}min</p>
                      {isFirst && (
                        <div className="flex gap-2">
                          <button onClick={() => { const link = s.meetingLink || s.link; if (link) window.open(link, '_blank'); else toast.info('Meeting link will be available before the session starts.'); }} className="flex items-center gap-1.5 text-xs py-1.5 px-3 rounded-xl font-bold" style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}>
                            <Video size={11} /> Join
                          </button>
                          <button onClick={() => router.push('/counselor/sessions')} className="flex items-center gap-1.5 text-xs py-1.5 px-3 rounded-lg border border-white/10 text-slate-300">
                            <FileText size={11} /> Notes
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Coaching Tools */}
          <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'rgba(112,0,255,0.05)', borderColor: 'rgba(209,188,255,0.2)' }}>
            <p className="text-xs font-bold uppercase tracking-wider mb-3 font-label" style={{ color: '#d1bcff' }}>Coaching Tools</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: Brain,    label: 'AI Analysis' },
                { icon: BookOpen, label: 'Templates' },
                { icon: BarChart3, label: 'Report' },
                { icon: CreditCard, label: 'Salary Data' },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <button key={tool.label} onClick={() => {
                    if (tool.label === 'AI Analysis') router.push('/counselor/mentees');
                    else if (tool.label === 'Templates') router.push('/counselor/resources');
                    else if (tool.label === 'Report') router.push('/counselor/earnings');
                    else if (tool.label === 'Salary Data') toast.success('Salary data insights available in the earnings dashboard.');
                  }} className="flex flex-col items-center p-3 rounded-xl transition-all hover:bg-white/5" style={{ backgroundColor: '#0a0e14' }}>
                    <Icon size={18} className="mb-1" style={{ color: '#d1bcff' }} />
                    <span className="text-xs text-white">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mentees Table */}
      <div className="mt-8 rounded-2xl border border-white/5 overflow-x-auto" style={{ backgroundColor: '#1c2026' }}>
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between" style={{ backgroundColor: '#262a31' }}>
          <h3 className="font-headline font-semibold text-white">Active Mentees</h3>
          <a href="/counselor/mentees" className="text-xs font-bold" style={{ color: '#00E5FF' }}>View All</a>
        </div>

        {isLoading ? (
          <div className="divide-y divide-white/5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="grid grid-cols-5 px-6 py-4 gap-4 min-w-[600px] animate-pulse">
                <div className="col-span-2 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-white/10 flex-shrink-0" />
                  <div className="flex-1"><div className="h-3 bg-white/10 rounded w-24 mb-1.5" /><div className="h-2.5 bg-white/5 rounded w-32" /></div>
                </div>
                <div className="h-3 bg-white/5 rounded" />
                <div className="h-3 bg-white/5 rounded w-16" />
                <div className="h-6 bg-white/5 rounded-full w-20" />
              </div>
            ))}
          </div>
        ) : mentees.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Users size={28} className="text-slate-600 mb-3" />
            <p className="text-white font-bold mb-1">No mentees yet</p>
            <p className="text-slate-500 text-xs">Mentees appear here when clients book sessions with you.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {mentees.map((mentee) => (
              <div key={mentee.id} className="grid grid-cols-5 px-6 py-4 items-center hover:bg-white/[0.02] transition-colors min-w-[600px]">
                <div className="col-span-2 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ backgroundColor: `${mentee.color}20`, color: mentee.color }}>
                    {mentee.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{mentee.name}</p>
                    <p className="text-xs text-slate-400">{mentee.role}</p>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Sessions</span>
                    <span style={{ color: mentee.color }}>{mentee.progress}%</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ backgroundColor: '#262a31', width: '100px' }}>
                    <div className="h-full rounded-full" style={{ width: `${mentee.progress}%`, backgroundColor: mentee.color }} />
                  </div>
                </div>
                <p className="text-xs text-slate-400">{mentee.lastSession}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium" style={{ backgroundColor: STATUS_COLORS[mentee.status]?.bg ?? 'rgba(100,116,139,0.1)', color: STATUS_COLORS[mentee.status]?.text ?? '#64748b' }}>
                    {mentee.status}
                  </span>
                  <a href="/counselor/mentees" className="text-xs px-2 py-1 rounded-lg" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>View</a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
