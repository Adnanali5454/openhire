'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Clock, Plus, Video, FileText, AlertCircle, Loader2, Check, X, Save } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { counselingApi } from '@/lib/api';
import { toast } from 'sonner';

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  PENDING:   { bg: 'rgba(245,158,11,0.1)',  text: '#fcd34d', border: 'rgba(245,158,11,0.25)' },
  CONFIRMED: { bg: 'rgba(16,185,129,0.1)',  text: '#6ee7b7', border: 'rgba(16,185,129,0.25)' },
  COMPLETED: { bg: 'rgba(0,229,255,0.1)',   text: '#00E5FF', border: 'rgba(0,229,255,0.25)' },
  CANCELLED: { bg: 'rgba(239,68,68,0.1)',   text: '#fca5a5', border: 'rgba(239,68,68,0.25)' },
};

const STATUS_TABS = ['all', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

function formatSessionTime(dateStr: string) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((d.getTime() - now.getTime()) / 86400000);
  const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (diff === 0) return `TODAY · ${timeStr}`;
  if (diff === 1) return `TOMORROW · ${timeStr}`;
  if (diff === -0 || diff < 0) return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ` · ${timeStr}`;
  const dayName = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  return `${dayName} · ${timeStr}`;
}

function SessionSkeleton() {
  return (
    <div className="relative pl-12 pb-6">
      <div className="absolute left-2 top-1.5 w-6 h-6 rounded-full animate-pulse" style={{ backgroundColor: '#262a31' }} />
      <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: '#1c2026' }}>
        <div className="h-3 w-32 rounded mb-2" style={{ backgroundColor: '#262a31' }} />
        <div className="h-4 w-40 rounded mb-1" style={{ backgroundColor: '#262a31' }} />
        <div className="h-3 w-52 rounded" style={{ backgroundColor: '#262a31' }} />
      </div>
    </div>
  );
}

export default function CounselorSessionsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('timeline');
  const queryClient = useQueryClient();
  const router = useRouter();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['counselor-sessions', statusFilter],
    queryFn: () => counselingApi.getSessions({
      status: statusFilter !== 'all' ? statusFilter : undefined,
      limit: 50,
    }).then((r: any) => {
      const d = r.data?.data ?? r.data;
      return Array.isArray(d) ? d : (d?.sessions ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const [completingSessionId, setCompletingSessionId] = useState<string | null>(null);
  const completeMutation = useMutation({
    mutationFn: (id: string) => {
      setCompletingSessionId(id);
      return counselingApi.updateSessionStatus(id, 'COMPLETED');
    },
    onSuccess: () => {
      setCompletingSessionId(null);
      queryClient.invalidateQueries({ queryKey: ['counselor-sessions'] });
    },
    onError: () => {
      setCompletingSessionId(null);
    },
  });

  // Session notes
  const [notesSessionId, setNotesSessionId] = useState<string | null>(null);
  const [notesText, setNotesText] = useState('');
  const notesMutation = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes: string }) => counselingApi.addSessionNotes(id, notes),
    onSuccess: () => {
      toast.success('Session notes saved.');
      setNotesSessionId(null);
      setNotesText('');
      queryClient.invalidateQueries({ queryKey: ['counselor-sessions'] });
    },
    onError: () => toast.error('Failed to save notes.'),
  });

  const openNotes = (session: any) => {
    setNotesSessionId(session.id);
    setNotesText(session.notes ?? '');
  };

  const sessions: any[] = data ?? [];

  function getClientName(s: any) {
    const u = s.jobSeeker ?? s.client ?? s.user ?? {};
    return (`${u.firstName ?? ''} ${u.lastName ?? ''}`.trim()) || (u.email ?? 'Client');
  }

  function getSessionType(s: any) {
    return s.topic ?? s.type ?? s.title ?? 'Counseling Session';
  }

  function getDuration(s: any) {
    return s.duration ? `${s.duration}min` : '60min';
  }

  const isActive = (s: any) => {
    if (!s.scheduledAt) return false;
    const d = new Date(s.scheduledAt);
    const now = new Date();
    return d.getTime() - now.getTime() < 3600000 && d.getTime() > now.getTime() - 3600000;
  };

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      {/* Header */}
      <div className="mb-6 md:mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold font-headline text-white tracking-tight">
            Session <span style={{ color: '#00E5FF' }}>Schedule</span>
          </h2>
          <p className="text-slate-400 mt-1 font-label">
            {isLoading ? 'Loading sessions…' : `${sessions.length} session${sessions.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          onClick={() => router.push('/counselor/mentors')}
          className="flex items-center gap-2 text-sm py-2.5 px-5 rounded-xl font-bold transition-opacity hover:opacity-90 self-start sm:self-auto"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}
        >
          <Plus size={15} /> New Session
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-6">
        <div className="flex gap-1 rounded-xl p-1 flex-1 overflow-x-auto" style={{ backgroundColor: '#1c2026' }}>
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className="flex-shrink-0 py-2 px-3 rounded-lg text-xs font-semibold capitalize transition-all font-headline"
              style={statusFilter === tab ? { backgroundColor: 'rgba(0,229,255,0.12)', color: '#00E5FF' } : { color: '#94a3b8' }}
            >
              {tab.toLowerCase()}
            </button>
          ))}
        </div>
        <div className="flex rounded-xl p-1 gap-1 flex-shrink-0" style={{ backgroundColor: '#1c2026' }}>
          {(['timeline', 'list'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className="py-2 px-4 rounded-lg text-xs font-semibold capitalize transition-all font-headline"
              style={viewMode === mode ? { backgroundColor: 'rgba(0,229,255,0.12)', color: '#00E5FF' } : { color: '#94a3b8' }}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {isError && (
        <div className="rounded-2xl p-6 border border-red-500/20 flex items-center gap-3 mb-4" style={{ backgroundColor: 'rgba(239,68,68,0.05)' }}>
          <AlertCircle size={20} className="text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-400">Failed to load sessions. Please refresh.</p>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && sessions.length === 0 && (
        <div className="rounded-2xl p-12 border border-white/5 text-center" style={{ backgroundColor: '#1c2026' }}>
          <Calendar size={32} className="mx-auto mb-3 text-slate-500" />
          <p className="text-white font-semibold mb-1">No sessions found</p>
          <p className="text-slate-400 text-sm">Sessions will appear here once clients book with you.</p>
        </div>
      )}

      {/* Timeline View */}
      {viewMode === 'timeline' && (
        <div className="space-y-0">
          {isLoading
            ? [1, 2, 3].map(i => <SessionSkeleton key={i} />)
            : sessions.map((session: any, i: number) => {
                const active = isActive(session);
                const status = (session.status ?? 'PENDING').toUpperCase();
                const sc = STATUS_COLORS[status] ?? STATUS_COLORS['PENDING'];
                const clientName = getClientName(session);
                const sessionType = getSessionType(session);

                return (
                  <div key={session.id} className="relative pl-12 pb-6">
                    {i < sessions.length - 1 && (
                      <div className="absolute left-[17px] top-8 bottom-0 w-0.5" style={{ backgroundColor: active ? 'rgba(0,229,255,0.3)' : 'rgba(255,255,255,0.1)' }} />
                    )}
                    <div
                      className="absolute left-2 top-1.5 w-6 h-6 rounded-full"
                      style={active
                        ? { backgroundColor: '#00E5FF', boxShadow: '0 0 12px rgba(0,229,255,0.5)' }
                        : { backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.1)' }
                      }
                    />
                    <div className="rounded-2xl p-5 border transition-all" style={{ backgroundColor: active ? 'rgba(0,229,255,0.04)' : '#1c2026', borderColor: active ? 'rgba(0,229,255,0.2)' : 'rgba(255,255,255,0.05)' }}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold mb-1 font-label" style={{ color: active ? '#00E5FF' : '#64748b' }}>
                            {session.scheduledAt ? formatSessionTime(session.scheduledAt) : '—'}
                          </p>
                          <p className="text-base font-bold text-white">{clientName}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{sessionType} · {getDuration(session)}</p>
                          <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full border" style={{ backgroundColor: sc.bg, color: sc.text, borderColor: sc.border }}>
                            {status.charAt(0) + status.slice(1).toLowerCase()}
                          </span>
                        </div>
                        <div className="flex gap-2 flex-shrink-0 flex-wrap justify-end">
                          {active && session.meetingLink && (
                            <a
                              href={session.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-xs py-2 px-4 rounded-xl font-bold"
                              style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}
                            >
                              <Video size={13} /> Join Call
                            </a>
                          )}
                          {status === 'CONFIRMED' && (
                            <button
                              onClick={() => completeMutation.mutate(session.id)}
                              disabled={completingSessionId === session.id && completeMutation.isPending}
                              className="flex items-center gap-2 text-xs py-2 px-3 rounded-xl border border-green-500/30 text-green-400 hover:border-green-500/60 transition-all disabled:opacity-50"
                            >
                              {completingSessionId === session.id && completeMutation.isPending ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                              Complete
                            </button>
                          )}
                          <button onClick={() => openNotes(session)} className="flex items-center gap-2 text-xs py-2 px-3 rounded-xl border border-white/10 text-slate-300 hover:border-white/30 transition-all">
                            <FileText size={13} /> Notes
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && !isLoading && sessions.length > 0 && (
        <div className="rounded-2xl border border-white/5 overflow-x-auto" style={{ backgroundColor: '#1c2026' }}>
          <div className="grid grid-cols-6 px-6 py-3 border-b border-white/5 text-xs text-slate-400 uppercase tracking-wider font-label min-w-[600px]" style={{ backgroundColor: '#262a31' }}>
            <span className="col-span-2">Mentee</span>
            <span>Date & Time</span>
            <span>Type</span>
            <span>Duration</span>
            <span>Status</span>
          </div>
          {sessions.map((session: any) => {
            const status = (session.status ?? 'PENDING').toUpperCase();
            const sc = STATUS_COLORS[status] ?? STATUS_COLORS['PENDING'];
            const clientName = getClientName(session);
            return (
              <div key={session.id} className="grid grid-cols-6 px-6 py-4 items-center border-b border-white/5 hover:bg-white/[0.02] transition-colors min-w-[600px]">
                <div className="col-span-2 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ backgroundColor: 'rgba(0,229,255,0.15)', color: '#00E5FF' }}>
                    {clientName.charAt(0).toUpperCase()}
                  </div>
                  <p className="text-sm font-semibold text-white truncate">{clientName}</p>
                </div>
                <p className="text-xs text-slate-400">{session.scheduledAt ? formatSessionTime(session.scheduledAt) : '—'}</p>
                <p className="text-xs text-slate-300">{getSessionType(session)}</p>
                <p className="text-xs text-slate-400">{getDuration(session)}</p>
                <span className="text-xs px-2 py-0.5 rounded-full w-fit" style={{ backgroundColor: sc.bg, color: sc.text }}>
                  {status.charAt(0) + status.slice(1).toLowerCase()}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Session Notes Modal */}
      {notesSessionId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setNotesSessionId(null)}>
          <div className="rounded-2xl p-6 border border-white/10 w-full max-w-lg mx-4" style={{ backgroundColor: '#1c2026' }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold font-headline text-white">Session Notes</h3>
              <button onClick={() => setNotesSessionId(null)} className="text-slate-400 hover:text-white"><X size={18} /></button>
            </div>
            <textarea
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="Write your session notes here..."
              className="w-full h-40 px-4 py-3 text-sm rounded-xl border border-white/10 outline-none text-slate-200 placeholder-slate-500 resize-none mb-4"
              style={{ backgroundColor: '#0a0e14' }}
            />
            <div className="flex gap-3">
              <button
                onClick={() => notesMutation.mutate({ id: notesSessionId, notes: notesText })}
                disabled={notesMutation.isPending}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm rounded-xl font-bold hover:opacity-90 disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
              >
                {notesMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Save Notes
              </button>
              <button
                onClick={() => setNotesSessionId(null)}
                className="flex-1 py-2.5 text-sm rounded-xl font-label border border-white/10 text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
