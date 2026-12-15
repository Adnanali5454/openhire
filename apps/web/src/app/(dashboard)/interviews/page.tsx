'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, AlertCircle, Loader2, ExternalLink, RefreshCw, Brain, X } from 'lucide-react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { interviewsApi, aiApi } from '@/lib/api';

function formatDateTime(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((d.getTime() - now.getTime()) / 86400000);

  const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  const dateLabel =
    diff === 0 ? 'Today' :
    diff === 1 ? 'Tomorrow' :
    diff > 1 && diff < 7 ? `In ${diff} days` :
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return { dateLabel, timeStr };
}

function formatPastDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const GRADIENTS = [
  'from-blue-500 to-blue-700',
  'from-purple-500 to-purple-800',
  'from-orange-400 to-red-500',
  'from-teal-400 to-cyan-600',
  'from-green-500 to-emerald-700',
  'from-indigo-500 to-indigo-800',
];

function InterviewSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="flex gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-40 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="h-2.5 w-28 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
        <div className="h-4 w-20 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
      <div className="flex gap-2">
        <div className="h-8 flex-1 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="h-8 flex-1 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
    </div>
  );
}

export default function InterviewsPage() {
  const queryClient = useQueryClient();
  const [prepModal, setPrepModal] = useState<any>(null);

  const prepMutation = useMutation({
    mutationFn: (job: any) => aiApi.generateInterviewPrep({ job }),
    onSuccess: (response: any) => {
      const result = response.data?.data ?? response.data;
      setPrepModal(result);
    },
    onError: () => {
      const { toast } = require('sonner');
      toast.error('Failed to generate interview prep.');
    },
  });

  const { data: upcomingData, isLoading: loadingUpcoming, isError: errorUpcoming } = useQuery({
    queryKey: ['interviews', 'upcoming'],
    queryFn: () => interviewsApi.getInterviews({ status: 'SCHEDULED', limit: 10 }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.interviews ?? d?.items ?? []);
    }),
    staleTime: 60_000,
    retry: 1,
  });

  const { data: pastData, isLoading: loadingPast, isError: errorPast } = useQuery({
    queryKey: ['interviews', 'past'],
    queryFn: () => interviewsApi.getInterviews({ status: 'COMPLETED,CANCELLED', limit: 10 }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.interviews ?? d?.items ?? []);
    }),
    staleTime: 120_000,
    retry: 1,
  });

  const upcoming: any[] = Array.isArray(upcomingData) ? upcomingData : [];
  const past: any[] = Array.isArray(pastData) ? pastData : [];

  return (
    <div className="p-4 md:p-8">
      {/* Header — no Schedule Interview button for job seekers (recruiters schedule interviews) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Interview Hub</h2>
          <p className="text-slate-400 text-sm mt-1">Track and prepare for all your interviews</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: upcoming + past */}
        <div className="lg:col-span-2">
          {/* Upcoming */}
          <h3 className="text-xs font-semibold font-headline mb-4 text-slate-400 uppercase tracking-wider">Upcoming</h3>
          {loadingUpcoming ? (
            <div className="space-y-4 mb-8">
              <InterviewSkeleton />
              <InterviewSkeleton />
            </div>
          ) : errorUpcoming || upcoming.length === 0 ? (
            <div
              className="rounded-2xl p-8 border border-white/5 text-center mb-8"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <Calendar size={28} className="mx-auto mb-3 text-slate-500" />
              <p className="text-sm text-slate-400">No upcoming interviews scheduled.</p>
              <p className="text-xs text-slate-500 mt-1">Interviews will appear here when a recruiter schedules one with you.</p>
            </div>
          ) : (
            <div className="space-y-4 mb-8">
              {upcoming.map((interview: any, idx: number) => {
                const company = interview.application?.job?.company?.name ?? 'Company';
                const jobTitle = interview.application?.job?.title ?? 'Interview';
                const initial = company[0]?.toUpperCase() ?? 'C';
                const gradient = GRADIENTS[idx % GRADIENTS.length];
                const { dateLabel, timeStr } = formatDateTime(interview.scheduledAt);
                const isUrgent = new Date(interview.scheduledAt).getTime() - Date.now() < 86400000 * 2;

                return (
                  <div
                    key={interview.id}
                    className="rounded-2xl p-5 border transition-colors"
                    style={{
                      backgroundColor: 'var(--surface-container)',
                      borderColor: isUrgent ? 'rgba(0,229,255,0.2)' : 'rgba(255,255,255,0.05)',
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold`}>
                          {initial}
                        </div>
                        <div>
                          <p className="font-semibold font-headline text-sm" style={{ color: 'var(--on-surface)' }}>
                            {company} · {jobTitle}
                          </p>
                          <p className="text-xs text-slate-400">{interview.type ?? 'Interview'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold" style={{ color: isUrgent ? 'var(--primary)' : 'var(--on-surface)' }}>
                          {dateLabel}
                        </p>
                        <p className="text-xs text-slate-400">{timeStr} · {interview.duration ?? 60} min</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      {interview.meetingLink && (
                        <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-1 rounded-full">
                          {interview.meetingPlatform ?? 'Video Call'}
                        </span>
                      )}
                      {interview.type && (
                        <span className="text-xs px-2 py-1 rounded-full text-slate-300" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                          {interview.type.replace(/_/g, ' ')}
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => prepMutation.mutate(interview.application?.job)}
                        disabled={prepMutation.isPending}
                        className="flex items-center justify-center gap-1 px-3 py-2 text-xs rounded-xl font-label transition-colors text-[#00E5FF] hover:opacity-80"
                        style={{ backgroundColor: 'rgba(0,229,255,0.1)' }}
                        title="Prep with AI"
                      >
                        {prepMutation.isPending ? <Loader2 size={12} className="animate-spin" /> : <Brain size={12} />}
                        Prep
                      </button>
                      <Link
                        href={`/applications${interview.applicationId ? `?highlight=${interview.applicationId}` : ''}`}
                        className="flex-1 py-2 text-xs rounded-xl font-label transition-colors text-center text-slate-300"
                        style={{ backgroundColor: 'var(--surface-container-high)' }}
                      >
                        View Application
                      </Link>
                      {interview.meetingLink ? (
                        <a
                          href={interview.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-2 text-xs bg-gradient-to-r from-[#00E5FF] to-[#00b2cc] text-[#001f24] font-bold rounded-xl font-label flex items-center justify-center gap-1"
                        >
                          Join Call <ExternalLink size={12} />
                        </a>
                      ) : (
                        <div className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                          <span className="text-xs text-slate-400">Meeting link will be available before the session</span>
                          {new Date(interview.scheduledAt).getTime() - Date.now() < 86400000 && (
                            <button
                              className="text-xs text-[#00E5FF] hover:text-[#00b2cc] flex items-center gap-1 font-label"
                              onClick={() => queryClient.invalidateQueries({ queryKey: ['interviews'] })}
                            >
                              <RefreshCw size={12} /> Refresh
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Past Interviews */}
          <h3 className="text-xs font-semibold font-headline mb-4 text-slate-400 uppercase tracking-wider">Past Interviews</h3>
          {loadingPast ? (
            <div className="space-y-3">
              <InterviewSkeleton />
            </div>
          ) : errorPast || past.length === 0 ? (
            <div
              className="rounded-2xl p-6 border border-white/5 text-center"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <p className="text-sm text-slate-400">No past interviews yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {past.map((interview: any, idx: number) => {
                const company = interview.application?.job?.company?.name ?? 'Company';
                const jobTitle = interview.application?.job?.title ?? 'Interview';
                const initial = company[0]?.toUpperCase() ?? 'C';
                const gradient = GRADIENTS[idx % GRADIENTS.length];
                const status = interview.status ?? 'COMPLETED';
                const isCancelled = status === 'CANCELLED';

                return (
                  <div
                    key={interview.id}
                    className={`rounded-2xl p-4 cursor-pointer border border-white/5 hover:border-white/10 transition-colors ${isCancelled ? 'opacity-50' : ''}`}
                    style={{ backgroundColor: 'var(--surface-container)' }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-sm`}>
                          {initial}
                        </div>
                        <div>
                          <p className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>
                            {company} · {jobTitle}
                          </p>
                          <p className="text-xs text-slate-400">
                            {interview.type ?? 'Interview'} · Completed {formatPastDate(interview.scheduledAt)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          isCancelled
                            ? 'text-red-400 bg-red-400/10'
                            : interview.feedback
                            ? 'text-green-400 bg-green-400/10'
                            : 'text-yellow-400 bg-yellow-400/10'
                        }`}
                      >
                        {isCancelled ? 'Cancelled' : interview.feedback ? 'Feedback Received' : 'Awaiting Feedback'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: stats */}
        <div className="space-y-4">
          <div
            className="rounded-2xl p-4 border border-white/5"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            <h3 className="text-sm font-semibold font-headline mb-3" style={{ color: 'var(--on-surface)' }}>Interview Stats</h3>
            {loadingUpcoming || loadingPast ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-4 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {[
                  { label: 'Upcoming', value: String(upcoming.length), color: 'var(--primary)' },
                  { label: 'Completed', value: String(past.filter((i: any) => i.status === 'COMPLETED').length), color: '#10b981' },
                  { label: 'Cancelled', value: String(past.filter((i: any) => i.status === 'CANCELLED').length), color: '#ef4444' },
                ].map((stat) => (
                  <div key={stat.label} className="flex justify-between text-xs">
                    <span className="text-slate-400">{stat.label}</span>
                    <span className="font-semibold" style={{ color: stat.color }}>{stat.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            className="rounded-2xl p-4 border border-white/5"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            <h3 className="text-sm font-semibold font-headline mb-2" style={{ color: 'var(--on-surface)' }}>Preparation Tips</h3>
            <div className="space-y-2">
              {[
                'Research the company mission and recent news before your call.',
                'Prepare 2–3 questions for the interviewer — it signals genuine interest.',
                'Have a copy of your resume visible during the call.',
              ].map((tip, i) => (
                <div key={i} className="p-2 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                  <p className="text-xs" style={{ color: 'var(--on-surface)' }}>{tip}</p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl p-4 border border-white/5"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            <h3 className="text-sm font-semibold font-headline mb-2" style={{ color: 'var(--on-surface)' }}>Note</h3>
            <p className="text-xs text-slate-400">
              Interviews are scheduled by recruiters. You'll receive a notification when an interview is booked for you.
            </p>
            <Link href="/applications" className="block mt-3 text-xs hover:underline" style={{ color: 'var(--primary)' }}>
              View your applications →
            </Link>
          </div>
        </div>
      </div>

      {/* AI Interview Prep Modal */}
      {prepModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setPrepModal(null)}>
          <div
            className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-white/10 p-6"
            style={{ backgroundColor: '#1c2026' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold font-headline flex items-center gap-2" style={{ color: 'var(--on-surface)' }}>
                <Brain size={20} className="text-[#00E5FF]" />
                AI Interview Prep
              </h3>
              <button onClick={() => setPrepModal(null)} className="text-slate-400 hover:text-white"><X size={18} /></button>
            </div>

            {/* Key Topics */}
            {(prepModal.keyTopics ?? prepModal.topics ?? []).length > 0 && (
              <div className="mb-5">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Key Topics to Study</h4>
                <div className="flex flex-wrap gap-2">
                  {(prepModal.keyTopics ?? prepModal.topics ?? []).map((topic: string, i: number) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Common Questions */}
            {(prepModal.commonQuestions ?? prepModal.questions ?? []).length > 0 && (
              <div className="mb-5">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Common Questions</h4>
                <div className="space-y-2">
                  {(prepModal.commonQuestions ?? prepModal.questions ?? []).map((q: string, i: number) => (
                    <div key={i} className="p-3 rounded-xl border border-white/5 text-xs text-slate-300" style={{ backgroundColor: 'var(--surface-container-high, #262a31)' }}>
                      {q}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Company Research Tips */}
            {(prepModal.companyResearchTips ?? prepModal.companyTips ?? prepModal.researchTips ?? []).length > 0 && (
              <div className="mb-4">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Company Research Tips</h4>
                <div className="space-y-1.5">
                  {(prepModal.companyResearchTips ?? prepModal.companyTips ?? prepModal.researchTips ?? []).map((tip: string, i: number) => (
                    <p key={i} className="text-xs text-slate-300 flex gap-1.5">
                      <span className="text-[#00E5FF] flex-shrink-0">-</span>
                      {tip}
                    </p>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => setPrepModal(null)}
              className="w-full mt-2 py-2.5 text-xs rounded-xl font-label font-bold hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
