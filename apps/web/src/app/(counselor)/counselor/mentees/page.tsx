'use client';

import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { UserPlus, MessageCircle, Calendar, TrendingUp, AlertTriangle, Loader2, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { counselingApi } from '@/lib/api';
import { toast } from 'sonner';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Session {
  id: string;
  jobSeekerId?: string;
  clientId?: string;
  userId?: string;
  jobSeekerName?: string;
  clientName?: string;
  userName?: string;
  jobSeekerEmail?: string;
  clientEmail?: string;
  currentRole?: string;
  targetRole?: string;
  status: string;
  scheduledAt?: string;
  sessionDate?: string;
  date?: string;
  sessionType?: string;
  type?: string;
  notes?: string;
}

interface Mentee {
  id: string;
  name: string;
  email: string;
  currentRole: string;
  targetRole: string;
  sessionCount: number;
  nextSession: string | null;
  status: 'active' | 'interviewing' | 'flagged';
  initials: string;
  colorIndex: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const COLORS = ['#00E5FF', '#d1bcff', '#6ee7b7', '#fb923c', '#f472b6', '#a78bfa'];

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getClientId(session: Session): string {
  return session.jobSeekerId ?? session.clientId ?? session.userId ?? '';
}

function getClientName(session: Session): string {
  return session.jobSeekerName ?? session.clientName ?? session.userName ?? 'Unknown Client';
}

function getClientEmail(session: Session): string {
  return session.jobSeekerEmail ?? session.clientEmail ?? '';
}

function getSessionDate(session: Session): Date | null {
  const raw = session.scheduledAt ?? session.sessionDate ?? session.date;
  if (!raw) return null;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
}

function formatNextSession(date: Date | null): string {
  if (!date) return 'Not scheduled';
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (days < 0) return 'Past session';
  if (days === 0) return `Today ${timeStr}`;
  if (days === 1) return `Tomorrow ${timeStr}`;
  if (days < 7) return `${date.toLocaleDateString([], { weekday: 'short' })} ${timeStr}`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function deriveMenteeStatus(sessions: Session[]): 'active' | 'interviewing' | 'flagged' {
  const statuses = sessions.map((s) => s.status?.toLowerCase() ?? '');
  if (statuses.some((s) => s.includes('interview'))) return 'interviewing';
  if (statuses.some((s) => s.includes('cancel') || s.includes('flag'))) return 'flagged';
  return 'active';
}

const statusStyle: Record<string, { bg: string; text: string }> = {
  active:       { bg: 'rgba(0,229,255,0.1)',   text: '#00E5FF' },
  interviewing: { bg: 'rgba(209,188,255,0.1)', text: '#d1bcff' },
  flagged:      { bg: 'rgba(239,68,68,0.1)',   text: '#ef4444' },
};

// ─── Loading Skeleton ─────────────────────────────────────────────────────────
function MenteeSkeleton() {
  return (
    <div className="rounded-2xl p-6 border border-white/5 animate-pulse" style={{ backgroundColor: '#1c2026' }}>
      <div className="flex items-start gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-white/10" />
        <div className="flex-1">
          <div className="h-3.5 bg-white/10 rounded w-32 mb-2" />
          <div className="h-2.5 bg-white/5 rounded w-48" />
        </div>
        <div className="h-5 w-20 bg-white/10 rounded-full" />
      </div>
      <div className="h-2 bg-white/10 rounded-full mb-4" />
      <div className="flex gap-2 mb-4">
        {[60, 72, 80].map((w) => (
          <div key={w} className="h-5 bg-white/10 rounded-lg" style={{ width: w }} />
        ))}
      </div>
      <div className="flex justify-between pt-3 border-t border-white/5">
        <div className="h-3 bg-white/10 rounded w-28" />
        <div className="flex gap-2">
          <div className="w-8 h-8 rounded-lg bg-white/10" />
          <div className="w-8 h-8 rounded-lg bg-white/10" />
          <div className="w-14 h-8 rounded-lg bg-white/10" />
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function MenteesPage() {
  const router = useRouter();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['counselor-sessions-all'],
    queryFn: () => counselingApi.getSessions({}).then((r) => r.data),
    staleTime: 60_000,
  });

  // Derive unique mentees from sessions
  const mentees: Mentee[] = useMemo(() => {
    const raw: Session[] = Array.isArray(data)
      ? data as Session[]
      : Array.isArray((data as any)?.sessions)
      ? (data as any).sessions
      : Array.isArray((data as any)?.data)
      ? (data as any).data
      : [];

    // Group sessions by client ID
    const map = new Map<string, Session[]>();
    for (const s of raw) {
      const cid = getClientId(s);
      if (!cid) continue;
      if (!map.has(cid)) map.set(cid, []);
      map.get(cid)!.push(s);
    }

    return Array.from(map.entries()).map(([cid, sessions], idx) => {
      const first = sessions[0];
      const name = getClientName(first);

      // Find next upcoming session
      const upcoming = sessions
        .map(getSessionDate)
        .filter((d): d is Date => d !== null && d > new Date())
        .sort((a, b) => a.getTime() - b.getTime())[0] ?? null;

      return {
        id: cid,
        name,
        email: getClientEmail(first),
        currentRole: first.currentRole ?? 'Job Seeker',
        targetRole: first.targetRole ?? 'Target Role',
        sessionCount: sessions.length,
        nextSession: upcoming ? formatNextSession(upcoming) : 'Not scheduled',
        status: deriveMenteeStatus(sessions),
        initials: getInitials(name),
        colorIndex: idx % COLORS.length,
      };
    });
  }, [data]);

  const needAttention = mentees.filter((m) => m.status === 'flagged').length;
  const color = (m: Mentee) => COLORS[m.colorIndex];

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold font-headline text-white tracking-tight">
            My <span style={{ color: '#d1bcff' }}>Mentees</span>
          </h2>
          {isLoading ? (
            <div className="h-4 w-48 bg-white/10 rounded mt-2 animate-pulse" />
          ) : (
            <p className="text-slate-400 mt-1 font-label">
              {mentees.length} active mentee{mentees.length !== 1 ? 's' : ''}
              {needAttention > 0 && ` · ${needAttention} need${needAttention === 1 ? 's' : ''} attention`}
            </p>
          )}
        </div>
        <button
          onClick={() => {
            const profileUrl = window.location.origin + '/counselor/profile';
            navigator.clipboard.writeText(profileUrl).then(() => {
              toast.success('Profile link copied to clipboard! Share it to invite mentees.');
            }).catch(() => {
              toast.info(`Share this link to invite mentees: ${profileUrl}`);
            });
          }}
          className="flex items-center gap-2 text-sm py-2.5 px-5 rounded-xl font-bold self-start sm:self-auto"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}
        >
          <UserPlus size={15} /> Invite Mentees
        </button>
      </div>

      {/* Error state */}
      {isError && (
        <div className="rounded-2xl p-6 border border-red-500/20 mb-6" style={{ backgroundColor: 'rgba(239,68,68,0.08)' }}>
          <p className="text-red-400 text-sm">Failed to load mentees. Please refresh and try again.</p>
        </div>
      )}

      {/* Loading skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[...Array(4)].map((_, i) => <MenteeSkeleton key={i} />)}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && mentees.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: 'rgba(209,188,255,0.1)' }}>
            <Users size={28} style={{ color: '#d1bcff' }} />
          </div>
          <p className="text-white font-bold text-lg mb-1">No mentees yet</p>
          <p className="text-slate-400 text-sm max-w-xs">Once clients book sessions with you, they will appear here as mentees.</p>
        </div>
      )}

      {/* Mentee grid */}
      {!isLoading && !isError && mentees.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {mentees.map((mentee) => (
            <div key={mentee.id} className="rounded-2xl p-6 border border-white/5 hover:-translate-y-0.5 transition-all cursor-pointer" style={{ backgroundColor: '#1c2026' }}>
              {/* Top row */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-base font-bold" style={{ backgroundColor: `${color(mentee)}20`, color: color(mentee) }}>
                    {mentee.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{mentee.name}</p>
                    <p className="text-xs text-slate-400">{mentee.currentRole} → {mentee.targetRole}</p>
                  </div>
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full capitalize font-medium" style={{ backgroundColor: statusStyle[mentee.status].bg, color: statusStyle[mentee.status].text }}>
                  {mentee.status}
                </span>
              </div>

              {/* Flag for attention-needed mentees */}
              {mentee.status === 'flagged' && (
                <div className="flex items-center gap-2 mb-4 p-2.5 rounded-lg" style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
                  <AlertTriangle size={12} className="text-red-400 flex-shrink-0" />
                  <p className="text-xs text-red-300">Action needed — review latest session notes</p>
                </div>
              )}
              {mentee.status === 'interviewing' && (
                <div className="flex items-center gap-2 mb-4 p-2.5 rounded-lg" style={{ backgroundColor: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.2)' }}>
                  <TrendingUp size={12} style={{ color: '#00E5FF' }} className="flex-shrink-0" />
                  <p className="text-xs" style={{ color: '#00E5FF' }}>Currently in interview process</p>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <div className="text-xs text-slate-400">
                  <span className="mr-3">{mentee.sessionCount} session{mentee.sessionCount !== 1 ? 's' : ''}</span>
                  <span className="text-slate-500">{mentee.nextSession}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => router.push('/messages')} className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 text-slate-400 hover:text-white hover:border-white/30 transition-all">
                    <MessageCircle size={13} />
                  </button>
                  <button onClick={() => router.push('/counselor/sessions')} className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 text-slate-400 hover:text-white hover:border-white/30 transition-all">
                    <Calendar size={13} />
                  </button>
                  <button onClick={() => router.push('/counselor/sessions')} className="text-xs py-1.5 px-3 rounded-lg font-bold" style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}>
                    View
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
