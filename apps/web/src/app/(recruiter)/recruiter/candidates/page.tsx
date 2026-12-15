'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, UserPlus, AlertCircle, Loader2, Brain, Download } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationsApi, aiApi, jobsApi } from '@/lib/api';
import { toast } from 'sonner';

const GRADIENTS = [
  'from-[#00E5FF] to-blue-600',
  'from-purple-500 to-[#7000ff]',
  'from-green-500 to-emerald-700',
  'from-indigo-500 to-indigo-700',
  'from-teal-400 to-cyan-600',
  'from-orange-400 to-amber-600',
];

// Keyed by the real Prisma ApplicationStatus enum values.
const STATUS_COLORS: Record<string, { color: string; bg: string }> = {
  APPLIED:              { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' },
  UNDER_REVIEW:         { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)'  },
  SHORTLISTED:          { color: '#eab308', bg: 'rgba(234,179,8,0.1)'   },
  ASSESSMENT:           { color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  INTERVIEW_SCHEDULED:  { color: '#00E5FF', bg: 'rgba(0,229,255,0.1)'   },
  INTERVIEW_COMPLETED:  { color: '#22d3ee', bg: 'rgba(34,211,238,0.1)'  },
  OFFER_EXTENDED:       { color: '#d1bcff', bg: 'rgba(209,188,255,0.1)' },
  OFFER_ACCEPTED:       { color: '#10b981', bg: 'rgba(16,185,129,0.1)'  },
  OFFER_DECLINED:       { color: '#f87171', bg: 'rgba(248,113,113,0.1)' },
  HIRED:                { color: '#10b981', bg: 'rgba(16,185,129,0.1)'  },
  REJECTED:             { color: '#ef4444', bg: 'rgba(239,68,68,0.1)'   },
  WITHDRAWN:            { color: '#64748b', bg: 'rgba(100,116,139,0.1)' },
};

const STATUS_LABELS: Record<string, string> = {
  APPLIED: 'Applied', UNDER_REVIEW: 'Under Review', SHORTLISTED: 'Shortlisted',
  ASSESSMENT: 'Assessment', INTERVIEW_SCHEDULED: 'Interview', INTERVIEW_COMPLETED: 'Interviewed',
  OFFER_EXTENDED: 'Offer', OFFER_ACCEPTED: 'Offer Accepted', OFFER_DECLINED: 'Offer Declined',
  HIRED: 'Hired', REJECTED: 'Rejected', WITHDRAWN: 'Withdrawn',
};

// What "Advance →" moves each status to (valid ApplicationStatus transitions only).
const ADVANCE_NEXT: Record<string, string> = {
  APPLIED: 'UNDER_REVIEW',
  UNDER_REVIEW: 'SHORTLISTED',
  SHORTLISTED: 'INTERVIEW_SCHEDULED',
  ASSESSMENT: 'INTERVIEW_SCHEDULED',
  INTERVIEW_SCHEDULED: 'INTERVIEW_COMPLETED',
  INTERVIEW_COMPLETED: 'OFFER_EXTENDED',
  OFFER_EXTENDED: 'HIRED',
  OFFER_ACCEPTED: 'HIRED',
};

function CandidateSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="flex gap-3 mb-3">
        <div className="w-10 h-10 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-32 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="h-2.5 w-24 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
        <div className="h-6 w-16 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
      <div className="flex gap-2 mt-3">
        <div className="h-8 flex-1 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="h-8 flex-1 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
    </div>
  );
}

export default function CandidatesPage() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedJobForRank, setSelectedJobForRank] = useState('');
  const [aiScores, setAiScores] = useState<Record<string, number>>({});
  const [exportingCsv, setExportingCsv] = useState(false);
  const queryClient = useQueryClient();

  // Fetch recruiter's jobs for the AI rank job selector
  const { data: recruiterJobs } = useQuery({
    queryKey: ['recruiter-jobs-list'],
    queryFn: () => jobsApi.getJobs({ limit: 50 }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.jobs ?? d?.items ?? []);
    }),
    staleTime: 120_000,
  });

  const rankMutation = useMutation({
    mutationFn: (data: { jobId: string; applicationIds: string[] }) =>
      aiApi.rankCandidates(data),
    onSuccess: (response: any) => {
      const result = response.data?.data ?? response.data;
      const rankings: any[] = result.rankings ?? result.candidates ?? result ?? [];
      const newScores: Record<string, number> = {};
      rankings.forEach((r: any) => {
        const id = r.applicationId ?? r.candidateId ?? r.id;
        if (id) newScores[id] = r.score ?? r.rank ?? 0;
      });
      setAiScores(newScores);
      toast.success(`Ranked ${Object.keys(newScores).length} candidates`);
    },
    onError: () => toast.error('AI ranking failed. Please try again.'),
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['applications', 'recruiter', { searchQuery, statusFilter }],
    queryFn: () => applicationsApi.getApplications({
      limit: 50,
      status: statusFilter || undefined,
      search: searchQuery || undefined,
    }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.applications ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      applicationsApi.updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications', 'recruiter'] });
      toast.success('Candidate status updated');
    },
    onError: () => toast.error('Failed to update candidate status'),
  });

  const applications: any[] = data ?? [];

  const filtered = applications.filter(app => {
    if (!searchQuery) return true;
    const p = app.user?.profile ?? {};
    const name = `${p.firstName ?? app.user?.firstName ?? ''} ${p.lastName ?? app.user?.lastName ?? ''}`.toLowerCase();
    const jobTitle = app.job?.title?.toLowerCase() ?? '';
    const q = searchQuery.toLowerCase();
    return name.includes(q) || jobTitle.includes(q);
  });

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Candidates</h2>
          <p className="text-slate-400 text-sm mt-1">
            {isLoading ? 'Loading…' : <><span style={{ color: 'var(--primary)' }}>{filtered.length}</span> applications</>}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <select
            value={selectedJobForRank}
            onChange={(e) => setSelectedJobForRank(e.target.value)}
            className="border border-white/8 rounded-xl px-3 py-2 text-sm outline-none font-label text-slate-300"
            style={{ backgroundColor: '#262a31' }}
          >
            <option value="">Select job to rank...</option>
            {(recruiterJobs ?? []).map((j: any) => (
              <option key={j.id} value={j.id}>{j.title}</option>
            ))}
          </select>
          <button
            className="flex items-center gap-2 px-4 py-2 font-bold rounded-xl text-sm font-label hover:opacity-90 disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
            disabled={!selectedJobForRank || rankMutation.isPending || applications.length === 0}
            onClick={() => {
              if (!selectedJobForRank) { toast.info('Select a job first.'); return; }
              const ids = applications.map((a: any) => a.id);
              rankMutation.mutate({ jobId: selectedJobForRank, applicationIds: ids });
            }}
          >
            {rankMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Brain size={16} />}
            AI Rank
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2 border border-white/10 rounded-xl text-sm font-label text-slate-300 hover:opacity-80 disabled:opacity-50 transition-colors"
            style={{ backgroundColor: 'var(--surface-container)' }}
            disabled={exportingCsv}
            onClick={async () => {
              try {
                setExportingCsv(true);
                const response = await applicationsApi.exportCsv();
                const blob = new Blob([response.data as any], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'candidates-export.csv';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                toast.success('CSV exported successfully');
              } catch (e) {
                console.error('CSV export failed:', e);
                toast.error('Failed to export CSV');
              } finally {
                setExportingCsv(false);
              }
            }}
          >
            {exportingCsv ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl p-4 mb-6 border border-white/5 flex items-center gap-3 flex-wrap" style={{ backgroundColor: 'var(--surface-container)' }}>
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border border-white/5 rounded-xl py-2.5 pl-9 pr-4 text-sm outline-none font-label placeholder-slate-500 focus:border-[#00E5FF]/40"
            style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
            placeholder="Search candidates or jobs..."
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-label text-slate-300"
          style={{ backgroundColor: 'var(--surface-container-high)' }}
        >
          <option value="">All Stages</option>
          <option value="APPLIED">Applied</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="INTERVIEW_SCHEDULED">Interview</option>
          <option value="OFFER_EXTENDED">Offer</option>
          <option value="HIRED">Hired</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Error */}
      {isError && (
        <div className="rounded-2xl p-4 border border-red-500/20 mb-4 flex items-center gap-3" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-400">Failed to load candidates.</p>
        </div>
      )}

      {/* Candidates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <CandidateSkeleton key={i} />)
        ) : filtered.length === 0 ? (
          <div className="col-span-3 rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
            <AlertCircle size={28} className="mx-auto mb-3 text-slate-500" />
            <p className="text-slate-400">No candidates found.</p>
          </div>
        ) : (
          filtered.map((app: any, idx: number) => {
            const user = app.user ?? app.applicant ?? {};
            const firstName = user.profile?.firstName ?? user.firstName ?? '';
            const lastName = user.profile?.lastName ?? user.lastName ?? '';
            const name = (`${firstName} ${lastName}`.trim()) || (user.email ?? 'Candidate');
            const initial = name[0]?.toUpperCase() ?? 'C';
            const gradient = GRADIENTS[idx % GRADIENTS.length];
            const status = (app.status ?? 'APPLIED').toUpperCase();
            const statusStyle = STATUS_COLORS[status] ?? STATUS_COLORS['APPLIED'];
            const jobTitle = app.job?.title ?? 'Position';
            const company = app.job?.company?.name ?? '';

            return (
              <div
                key={app.id}
                className="rounded-2xl p-5 border border-white/5 hover:border-[#00E5FF]/20 transition-colors"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold`}>
                      {initial}
                    </div>
                    <div>
                      <p className="font-semibold text-sm font-headline" style={{ color: 'var(--on-surface)' }}>{name}</p>
                      <p className="text-xs text-slate-400">{jobTitle}{company ? ` · ${company}` : ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {aiScores[app.id] !== undefined && (
                      <span
                        className="text-xs px-2 py-1 rounded-full font-label font-bold"
                        style={{
                          color: aiScores[app.id] >= 80 ? '#10b981' : aiScores[app.id] >= 50 ? '#f59e0b' : '#ef4444',
                          backgroundColor: aiScores[app.id] >= 80 ? 'rgba(16,185,129,0.1)' : aiScores[app.id] >= 50 ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                        }}
                      >
                        AI: {aiScores[app.id]}
                      </span>
                    )}
                    <span
                      className="text-xs px-2 py-1 rounded-full font-label flex-shrink-0"
                      style={{ color: statusStyle.color, backgroundColor: statusStyle.bg }}
                    >
                      {STATUS_LABELS[status] ?? status.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
                    </span>
                  </div>
                </div>

                {user.profile?.headline && (
                  <p className="text-xs text-slate-400 mb-3">{user.profile.headline}</p>
                )}

                <div className="flex gap-2 mt-2">
                  <button
                    className="flex-1 py-2 text-xs rounded-xl font-label text-slate-300 hover:opacity-80 transition-colors"
                    style={{ backgroundColor: 'var(--surface-container-high)' }}
                    onClick={() => app.userId ? router.push(`/recruiter/candidates/${app.userId}`) : toast.info('Candidate profile not available.')}
                  >
                    View Profile
                  </button>
                  {ADVANCE_NEXT[status] && (
                    <button
                      onClick={() => updateStatusMutation.mutate({ id: app.id, status: ADVANCE_NEXT[status] })}
                      disabled={updateStatusMutation.isPending}
                      className="flex-1 py-2 text-xs bg-gradient-to-r from-[#00E5FF] to-[#00b2cc] text-[#001f24] font-bold rounded-xl font-label disabled:opacity-50"
                      title={`Advance to ${STATUS_LABELS[ADVANCE_NEXT[status]] ?? ADVANCE_NEXT[status]}`}
                    >
                      {updateStatusMutation.isPending ? <Loader2 size={14} className="animate-spin mx-auto" /> : 'Advance →'}
                    </button>
                  )}
                  {status !== 'REJECTED' && (
                    <button
                      onClick={() => updateStatusMutation.mutate({ id: app.id, status: 'REJECTED' })}
                      disabled={updateStatusMutation.isPending}
                      className="px-3 py-2 text-xs rounded-xl font-label text-red-400 disabled:opacity-50"
                      style={{ backgroundColor: 'rgba(239,68,68,0.1)' }}
                      aria-label="Reject candidate"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
