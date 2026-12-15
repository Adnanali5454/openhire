'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Timer, Users, Tag, Brain } from 'lucide-react';
import { api, analyticsApi, interviewsApi, applicationsApi } from '@/lib/api';
import { toast } from 'sonner';

const PIPELINE_STAGES = [
  { label: 'Applied',             colorFrom: '#00E5FF', colorTo: 'rgba(0,229,255,0.4)' },
  { label: 'Under Review',        colorFrom: '#00E5FF', colorTo: 'rgba(0,229,255,0.4)' },
  { label: 'Shortlisted',         colorFrom: '#d1bcff', colorTo: 'rgba(209,188,255,0.4)' },
  { label: 'Interview Scheduled', colorFrom: '#d1bcff', colorTo: 'rgba(209,188,255,0.4)' },
  { label: 'Interview Completed', colorFrom: '#f59e0b', colorTo: 'rgba(245,158,11,0.4)' },
  { label: 'Offer Extended',      colorFrom: '#10b981', colorTo: 'rgba(16,185,129,0.4)' },
  { label: 'Hired',               colorFrom: '#059669', colorTo: 'rgba(5,150,105,0.4)' },
];

const INTERVIEW_TIME_COLORS = ['#00E5FF', '#d1bcff', '#f59e0b'];
const CANDIDATE_GRADIENTS = ['from-[#00E5FF] to-blue-600', 'from-secondary to-[#7000ff]', 'from-green-500 to-emerald-700'];

function StatSkeleton() {
  return <div className="h-8 w-20 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />;
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export default function RecruiterDashboardPage() {
  const queryClient = useQueryClient();
  const [pipelinePeriod, setPipelinePeriod] = useState('this_month');
  const [remindingAll, setRemindingAll] = useState(false);

  const handleRemindAll = useCallback(async () => {
    setRemindingAll(true);
    try {
      const res = await api.post('/notifications/remind-feedback', {});
      const sent = (res.data as any)?.data?.remindersSent ?? 0;
      toast.success(sent > 0
        ? `Reminder sent to ${sent} reviewer${sent === 1 ? '' : 's'} with pending feedback.`
        : 'No pending interview feedback to remind about.');
    } catch {
      toast.error('Failed to send reminder notifications. Please try again.');
    } finally {
      setRemindingAll(false);
    }
  }, []);

  const advanceMutation = useMutation({
    mutationFn: (applicationId: string) => applicationsApi.updateApplicationStatus(applicationId, 'SHORTLISTED'),
    onSuccess: () => {
      toast.success('Candidate advanced to next stage');
      queryClient.invalidateQueries({ queryKey: ['recruiter-stats'] });
    },
    onError: () => toast.error('Failed to advance candidate'),
  });

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['recruiter-stats'],
    queryFn: () => analyticsApi.getRecruiterStats({}).then(r => (r.data as any)?.data ?? r.data),
  });

  const { data: todayInterviewsData, isLoading: interviewsLoading } = useQuery({
    queryKey: ['interviews', 'today'],
    queryFn: () => interviewsApi.getInterviews({ date: 'today', limit: 5 }).then(r => {
      const raw = (r.data as any)?.data ?? r.data;
      return Array.isArray(raw) ? raw : (raw?.interviews ?? raw?.items ?? []);
    }),
  });

  const stats = statsData ?? {};
  const todayInterviews: any[] = todayInterviewsData ?? [];

  // Normalize pipeline — backend returns either an array or a plain object {STATUS: count}
  const rawPipeline = stats.pipeline ?? {};
  const PIPELINE_STATUS_MAP: Record<string, number> = Array.isArray(rawPipeline)
    ? Object.fromEntries((rawPipeline as any[]).map((s: any) => [(s.status ?? s.label ?? '').toUpperCase(), s.count ?? 0]))
    : (typeof rawPipeline === 'object' ? rawPipeline as Record<string, number> : {});
  const STAGE_STATUS_KEYS = ['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEW_COMPLETED', 'OFFER_EXTENDED', 'HIRED'];
  const pipelineCounts = PIPELINE_STAGES.map((stage, i) => {
    const key = STAGE_STATUS_KEYS[i];
    const count = PIPELINE_STATUS_MAP[key] ?? PIPELINE_STATUS_MAP[key.toLowerCase()] ?? 0;
    return { ...stage, count };
  });

  const topFits: any[] = stats.topFits ?? stats.candidates ?? [];
  const pendingFeedback: any[] = stats.pendingFeedback ?? [];

  // Map backend field names to dashboard KPI fields
  // Backend returns: activeJobs, totalApplications, upcomingInterviews, pipeline (obj)
  const normalizedStats = {
    ...stats,
    totalCandidates: stats.totalCandidates ?? stats.totalApplications ?? 0,
    timeToHire: stats.timeToHire ?? null,
    offerAcceptRate: stats.offerAcceptRate ?? null,
    openhireMatches: stats.openhireMatches ?? 0,
  };

  // Build bar chart heights
  const maxCount = Math.max(...pipelineCounts.map((s) => s.count), 1);
  const pipelineDisplay = pipelineCounts.map((bar) => ({
    ...bar,
    height: `${Math.max((bar.count / maxCount) * 100, 2)}%`,
  }));

  const kpis = [
    { label: 'Time to Hire', value: normalizedStats.timeToHire != null ? `${stats.timeToHire}` : '—', unit: 'days avg', color: 'var(--primary)', icon: Timer, href: '/recruiter/analytics' },
    { label: 'Candidates', value: normalizedStats.totalCandidates != null ? String(normalizedStats.totalCandidates) : '—', unit: normalizedStats.candidateChange ?? '', color: 'var(--on-surface)', icon: Users, href: '/recruiter/candidates' },
    { label: 'Offer Accept', value: normalizedStats.offerAcceptRate != null ? `${normalizedStats.offerAcceptRate}%` : '—', unit: normalizedStats.offerAcceptChange ?? '', color: '#10b981', icon: Tag, href: '/recruiter/requisitions' },
    { label: 'AI Matches', value: normalizedStats.openhireMatches != null ? String(normalizedStats.openhireMatches) : '—', unit: 'Priority fits today', color: 'var(--primary)', icon: Brain, href: null },
  ];

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>ATS Command Center</h2>
        <p className="text-slate-400 text-sm mt-1">
          Real-time talent intelligence ·{' '}
          <span style={{ color: 'var(--primary)' }}>
            {statsLoading ? '…' : `${normalizedStats.openhireMatches ?? 0} AI priority matches today`}
          </span>
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {kpis.map(({ label, value, unit, color, icon: Icon, href }) => {
          const card = (
            <div className="rounded-2xl p-5 border border-white/5 hover:border-[#00E5FF]/30 transition-colors cursor-pointer" style={{ backgroundColor: 'var(--surface-container)' }}>
              <div className="flex justify-between mb-2">
                <span className="text-xs text-slate-400 font-label uppercase">{label}</span>
                <Icon size={20} style={{ color }} />
              </div>
              {statsLoading
                ? <div className="h-9 w-16 rounded animate-pulse mb-1" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                : <p className="text-3xl font-bold font-headline" style={{ color }}>{value}</p>
              }
              <p className="text-xs text-slate-400 mt-1">{unit}</p>
            </div>
          );
          return href ? <Link key={label} href={href}>{card}</Link> : <div key={label}>{card}</div>;
        })}
      </div>

      {/* Pipeline + right widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5 mb-5">
        {/* Pipeline chart */}
        <div className="lg:col-span-2 rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Pipeline Overview</h3>
            <select
              value={pipelinePeriod}
              onChange={(e) => setPipelinePeriod(e.target.value)}
              className="border border-white/5 rounded-lg px-3 py-1 text-xs outline-none font-label text-slate-300"
              style={{ backgroundColor: 'var(--surface-container-high)' }}
            >
              <option value="this_month">This Month</option>
              <option value="last_month">Last Month</option>
            </select>
          </div>
          {statsLoading ? (
            <div className="flex items-end gap-3 h-36">
              {PIPELINE_STAGES.map(s => (
                <div key={s.label} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full rounded-t animate-pulse" style={{ height: '60%', backgroundColor: 'var(--surface-container-high)' }} />
                  <span className="text-xs text-slate-500">{s.label}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-end gap-3 h-36">
              {pipelineDisplay.map((bar) => (
                <div key={bar.label} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-slate-400">{bar.count || ''}</span>
                  <div className="w-full rounded-t" style={{ height: bar.height, background: `linear-gradient(to top, ${bar.colorFrom}, ${bar.colorTo})`, minHeight: '4px' }} />
                  <span className="text-xs text-slate-500">{bar.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right widgets */}
        <div className="space-y-4">
          {/* Today's interviews */}
          <div className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Today's Interviews</h3>
              <Link href="/recruiter/interviews" className="text-xs" style={{ color: 'var(--primary)' }}>All →</Link>
            </div>
            {interviewsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => <div key={i} className="h-12 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />)}
              </div>
            ) : todayInterviews.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">No interviews scheduled today</p>
            ) : (
              <div className="space-y-2">
                {todayInterviews.map((iv: any, i: number) => (
                  <div key={iv.id} className="p-2.5 rounded-xl cursor-pointer transition-colors" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                    <div className="flex justify-between">
                      <p className="text-xs font-semibold" style={{ color: 'var(--on-surface)' }}>
                        {iv.candidate?.firstName ? `${iv.candidate.firstName} ${iv.candidate.lastName ?? ''}`.trim() : 'Candidate'}
                      </p>
                      <p className="text-xs font-bold" style={{ color: INTERVIEW_TIME_COLORS[i % INTERVIEW_TIME_COLORS.length] }}>
                        {iv.scheduledAt ? formatTime(iv.scheduledAt) : ''}
                      </p>
                    </div>
                    <p className="text-xs text-slate-400">{iv.title ?? iv.type ?? ''}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* OpenHire top fits */}
          <div className="rounded-2xl p-4 border border-[#7000ff]/30" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Brain size={16} style={{ color: 'var(--secondary)' }} />
              <h3 className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>AI Top Fits</h3>
            </div>
            {statsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => <div key={i} className="h-9 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />)}
              </div>
            ) : topFits.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">No top fits available yet</p>
            ) : (
              <div className="space-y-2">
                {topFits.slice(0, 3).map((c: any, i: number) => {
                  const name = c.firstName ? `${c.firstName} ${c.lastName ?? ''}`.trim() : c.name ?? 'Candidate';
                  return (
                    <div key={c.id ?? i} className="flex items-center gap-2 p-2 hover:bg-surface-container-high rounded-xl cursor-pointer transition-colors">
                      <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${CANDIDATE_GRADIENTS[i % CANDIDATE_GRADIENTS.length]} flex items-center justify-center text-xs font-bold text-white`}>
                        {name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold" style={{ color: 'var(--on-surface)' }}>{name}</p>
                        <p className="text-xs text-slate-400">{c.matchScore ?? c.fit ?? '—'}% fit</p>
                      </div>
                      <button
                        onClick={() => {
                          const appId = c.applicationId ?? c.id;
                          if (appId) advanceMutation.mutate(appId);
                          else toast.info('Navigate to candidates to advance this fit');
                        }}
                        disabled={advanceMutation.isPending}
                        className="text-xs px-2 py-0.5 rounded-full font-label transition-opacity hover:opacity-80 disabled:opacity-50"
                        style={{ color: 'var(--primary)', backgroundColor: 'rgba(0,229,255,0.1)' }}
                      >
                        {advanceMutation.isPending ? '...' : 'Advance'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            <Link href="/recruiter/candidates" className="w-full mt-3 py-2 text-xs rounded-xl font-label transition-colors text-center block" style={{ backgroundColor: 'rgba(209,188,255,0.1)', color: 'var(--secondary)' }}>
              View All Candidates →
            </Link>
          </div>
        </div>
      </div>

      {/* Pending feedback */}
      <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
        <div className="flex justify-between mb-3">
          <h3 className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Pending Feedback</h3>
          <button
            onClick={handleRemindAll}
            disabled={remindingAll}
            className="text-xs text-slate-400 hover:text-white font-label transition-colors disabled:opacity-50"
          >
            {remindingAll ? 'Sending...' : 'Remind All'}
          </button>
        </div>
        {statsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[1, 2, 3].map(i => <div key={i} className="h-20 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />)}
          </div>
        ) : pendingFeedback.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">No pending feedback — all scorecards submitted</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {pendingFeedback.map((fb: any, i: number) => {
              const name = fb.candidate?.firstName ? `${fb.candidate.firstName} ${fb.candidate.lastName ?? ''}`.trim() : fb.name ?? 'Candidate';
              const isDue = fb.dueToday || fb.urgent;
              return (
                <div key={fb.id ?? i} className="p-3 rounded-xl cursor-pointer transition-colors border" style={{ backgroundColor: 'var(--surface-container-high)', borderColor: isDue ? 'rgba(245,158,11,0.2)' : 'transparent' }}>
                  <div className="flex justify-between mb-1">
                    <p className="text-xs font-semibold" style={{ color: 'var(--on-surface)' }}>{name}</p>
                    <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ color: isDue ? '#f59e0b' : '#94a3b8', backgroundColor: isDue ? 'rgba(245,158,11,0.1)' : 'var(--surface-container-highest)' }}>
                      {fb.dueDate ? new Date(fb.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : isDue ? 'Due Today' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-1.5">{fb.stage ?? fb.round ?? 'Interview'}</p>
                  <Link href={`/recruiter/interviews${fb.interviewId ? `?id=${fb.interviewId}` : ''}`} className="text-xs hover:underline" style={{ color: 'var(--primary)' }}>Submit Scorecard →</Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
