'use client';

import React, { useState } from 'react';
import { Plus, ClipboardList, AlertCircle, ExternalLink, Loader2, X, Star } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { interviewsApi, applicationsApi } from '@/lib/api';
import { toast } from 'sonner';

const GRADIENTS = [
  'from-[#00E5FF] to-blue-600',
  'from-purple-500 to-[#7000ff]',
  'from-orange-400 to-amber-600',
  'from-teal-400 to-cyan-600',
  'from-green-500 to-emerald-700',
  'from-indigo-500 to-indigo-700',
  'from-pink-500 to-rose-600',
  'from-blue-400 to-indigo-600',
];

function formatDateTime(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((d.getTime() - now.getTime()) / 86400000);
  const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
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

function InterviewSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="flex gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-40 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="h-2.5 w-28 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
        <div className="h-4 w-16 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
      <div className="flex gap-2">
        <div className="h-7 flex-1 rounded-lg" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="h-7 w-20 rounded-lg" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
    </div>
  );
}

function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case 'SCHEDULED': return { color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'Scheduled' };
    case 'COMPLETED': return { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', label: 'Completed' };
    case 'CANCELLED': return { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', label: 'Cancelled' };
    case 'PENDING': return { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Pending Confirm' };
    default: return { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', label: status ?? 'Scheduled' };
  }
}

/* ───── Schedule Interview Modal ───── */
function ScheduleInterviewModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  const [applicationId, setApplicationId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [duration, setDuration] = useState(60);
  const [type, setType] = useState('VIDEO');
  const [meetingLink, setMeetingLink] = useState('');
  const [notes, setNotes] = useState('');

  const mutation = useMutation({
    mutationFn: (data: any) => interviewsApi.scheduleInterview(data),
    onSuccess: () => { toast.success('Interview scheduled'); onSuccess(); onClose(); },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to schedule interview'),
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl border border-white/10 p-6 mx-4" style={{ backgroundColor: 'var(--surface-container)' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Schedule Interview</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={18} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-label text-slate-400 mb-1 block">Application ID *</label>
            <input value={applicationId} onChange={(e) => setApplicationId(e.target.value)} placeholder="Paste application ID" className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 bg-transparent text-white focus:border-[#00E5FF] outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-label text-slate-400 mb-1 block">Date & Time *</label>
              <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 bg-transparent text-white focus:border-[#00E5FF] outline-none" />
            </div>
            <div>
              <label className="text-xs font-label text-slate-400 mb-1 block">Duration (min)</label>
              <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 text-white focus:border-[#00E5FF] outline-none" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                {[15, 30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{m} min</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-label text-slate-400 mb-1 block">Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 text-white focus:border-[#00E5FF] outline-none" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                {['VIDEO', 'PHONE', 'IN_PERSON', 'PANEL', 'TECHNICAL', 'CASE_STUDY'].map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-label text-slate-400 mb-1 block">Meeting Link</label>
              <input value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} placeholder="https://zoom.us/..." className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 bg-transparent text-white focus:border-[#00E5FF] outline-none" />
            </div>
          </div>
          <div>
            <label className="text-xs font-label text-slate-400 mb-1 block">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Prep instructions, topics to cover..." className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 bg-transparent text-white focus:border-[#00E5FF] outline-none resize-none" />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-xl text-slate-400 hover:text-white" style={{ backgroundColor: 'var(--surface-container-high)' }}>Cancel</button>
          <button
            disabled={!applicationId || !scheduledAt || mutation.isPending}
            onClick={() => mutation.mutate({ applicationId, scheduledAt: new Date(scheduledAt).toISOString(), durationMinutes: duration, type, meetingLink: meetingLink || undefined, notes: notes || undefined })}
            className="px-4 py-2 text-sm rounded-xl font-bold bg-[#00E5FF] text-[#001f24] hover:opacity-90 disabled:opacity-40"
          >
            {mutation.isPending ? <Loader2 size={14} className="animate-spin mx-auto" /> : 'Schedule'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───── Scorecard / Feedback Modal ───── */
function ScorecardModal({ open, onClose, interviewId, onSuccess }: { open: boolean; onClose: () => void; interviewId: string; onSuccess: () => void }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comments, setComments] = useState('');
  const [strengths, setStrengths] = useState('');
  const [concerns, setConcerns] = useState('');
  const [recommendation, setRecommendation] = useState('HIRE');

  const mutation = useMutation({
    mutationFn: (data: any) => interviewsApi.submitFeedback(interviewId, data),
    onSuccess: () => { toast.success('Scorecard submitted'); onSuccess(); onClose(); },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to submit scorecard'),
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl border border-white/10 p-6 mx-4 max-h-[90vh] overflow-y-auto" style={{ backgroundColor: 'var(--surface-container)' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Submit Scorecard</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={18} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-label text-slate-400 mb-2 block">Overall Rating *</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} onMouseEnter={() => setHoverRating(s)} onMouseLeave={() => setHoverRating(0)} onClick={() => setRating(s)}>
                  <Star size={24} className={`transition-colors ${(hoverRating || rating) >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} />
                </button>
              ))}
              <span className="text-xs text-slate-400 ml-2 self-center">{rating > 0 ? `${rating}/5` : ''}</span>
            </div>
          </div>
          <div>
            <label className="text-xs font-label text-slate-400 mb-1 block">Comments *</label>
            <textarea value={comments} onChange={(e) => setComments(e.target.value)} rows={3} placeholder="Overall assessment of the candidate..." className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 bg-transparent text-white focus:border-[#00E5FF] outline-none resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-label text-slate-400 mb-1 block">Strengths</label>
              <textarea value={strengths} onChange={(e) => setStrengths(e.target.value)} rows={2} placeholder="Key strengths observed..." className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 bg-transparent text-white focus:border-[#00E5FF] outline-none resize-none" />
            </div>
            <div>
              <label className="text-xs font-label text-slate-400 mb-1 block">Concerns</label>
              <textarea value={concerns} onChange={(e) => setConcerns(e.target.value)} rows={2} placeholder="Areas of concern..." className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 bg-transparent text-white focus:border-[#00E5FF] outline-none resize-none" />
            </div>
          </div>
          <div>
            <label className="text-xs font-label text-slate-400 mb-1 block">Recommendation</label>
            <select value={recommendation} onChange={(e) => setRecommendation(e.target.value)} className="w-full px-3 py-2 rounded-xl text-sm border border-white/10 text-white focus:border-[#00E5FF] outline-none" style={{ backgroundColor: 'var(--surface-container-high)' }}>
              <option value="STRONG_HIRE">Strong Hire</option>
              <option value="HIRE">Hire</option>
              <option value="NO_HIRE">No Hire</option>
              <option value="STRONG_NO_HIRE">Strong No Hire</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-xl text-slate-400 hover:text-white" style={{ backgroundColor: 'var(--surface-container-high)' }}>Cancel</button>
          <button
            disabled={rating === 0 || !comments.trim() || mutation.isPending}
            onClick={() => mutation.mutate({ rating, comments, strengths: strengths || undefined, concerns: concerns || undefined, recommendedAction: recommendation })}
            className="px-4 py-2 text-sm rounded-xl font-bold bg-[#00E5FF] text-[#001f24] hover:opacity-90 disabled:opacity-40"
          >
            {mutation.isPending ? <Loader2 size={14} className="animate-spin mx-auto" /> : 'Submit Scorecard'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RecruiterInterviewsPage() {
  const { data: upcomingData, isLoading: loadingUpcoming } = useQuery({
    queryKey: ['interviews', 'recruiter', 'upcoming'],
    queryFn: () => interviewsApi.getInterviews({ status: 'SCHEDULED,PENDING', limit: 20 }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.interviews ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const { data: pastData, isLoading: loadingPast } = useQuery({
    queryKey: ['interviews', 'recruiter', 'past'],
    queryFn: () => interviewsApi.getInterviews({ status: 'COMPLETED,CANCELLED', limit: 20 }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.interviews ?? d?.items ?? []);
    }),
    staleTime: 120_000,
  });

  const queryClient = useQueryClient();
  const upcoming: any[] = Array.isArray(upcomingData) ? upcomingData : [];
  const past: any[] = Array.isArray(pastData) ? pastData : [];
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scorecardInterviewId, setScorecardInterviewId] = useState<string | null>(null);

  const refreshInterviews = () => {
    queryClient.invalidateQueries({ queryKey: ['interviews'] });
  };

  return (
    <div className="p-4 md:p-8">
      <ScheduleInterviewModal open={showScheduleModal} onClose={() => setShowScheduleModal(false)} onSuccess={refreshInterviews} />
      {scorecardInterviewId && (
        <ScorecardModal open={true} onClose={() => setScorecardInterviewId(null)} interviewId={scorecardInterviewId} onSuccess={refreshInterviews} />
      )}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Interview Schedule</h2>
          <p className="text-slate-400 text-sm mt-1">
            {loadingUpcoming ? 'Loading…' : <><span style={{ color: 'var(--primary)' }}>{upcoming.length}</span> upcoming interviews</>}
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90 self-start sm:self-auto"
          onClick={() => setShowScheduleModal(true)}
        >
          <Plus size={16} />
          Schedule Interview
        </button>
      </div>

      {/* Upcoming */}
      <h3 className="text-xs font-semibold font-headline mb-4 text-slate-400 uppercase tracking-wider">Upcoming</h3>

      {loadingUpcoming ? (
        <div className="space-y-4 mb-8">
          <InterviewSkeleton />
          <InterviewSkeleton />
        </div>
      ) : upcoming.length === 0 ? (
        <div className="rounded-2xl p-8 border border-white/5 text-center mb-8" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={28} className="mx-auto mb-3 text-slate-500" />
          <p className="text-sm text-slate-400">No upcoming interviews scheduled.</p>
          <p className="text-xs text-slate-500 mt-1">Use the Schedule Interview button to book interviews with candidates.</p>
        </div>
      ) : (
        <div className="space-y-4 mb-8">
          {upcoming.map((iv: any, idx: number) => {
            const candidateName = iv.application
              ? (`${iv.application.user?.firstName ?? ''} ${iv.application.user?.lastName ?? ''}`.trim()) || (iv.application.user?.email ?? 'Candidate')
              : iv.candidateName ?? 'Candidate';
            const jobTitle = iv.application?.job?.title ?? iv.jobTitle ?? 'Position';
            const initial = candidateName[0]?.toUpperCase() ?? 'C';
            const gradient = GRADIENTS[idx % GRADIENTS.length];
            const { dateLabel, timeStr } = formatDateTime(iv.scheduledAt);
            const isUrgent = new Date(iv.scheduledAt).getTime() - Date.now() < 86400000 * 2;
            const statusStyle = getStatusStyle(iv.status);

            return (
              <div
                key={iv.id}
                className="rounded-2xl p-5 border transition-colors"
                style={{
                  backgroundColor: 'var(--surface-container)',
                  borderColor: isUrgent ? 'rgba(0,229,255,0.2)' : 'rgba(255,255,255,0.05)',
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold flex-shrink-0`}>
                      {initial}
                    </div>
                    <div>
                      <p className="font-semibold font-headline text-sm" style={{ color: 'var(--on-surface)' }}>
                        {candidateName} · {jobTitle}
                      </p>
                      <p className="text-xs text-slate-400">{iv.type?.replace(/_/g, ' ') ?? 'Interview'}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold" style={{ color: isUrgent ? 'var(--primary)' : 'var(--on-surface)' }}>
                      {dateLabel}
                    </p>
                    <p className="text-xs text-slate-400">{timeStr} · {iv.duration ?? 60} min</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  {iv.meetingPlatform && (
                    <span className="text-xs px-2 py-1 rounded-full text-blue-400 bg-blue-400/10">
                      {iv.meetingPlatform}
                    </span>
                  )}
                  {iv.type && (
                    <span className="text-xs px-2 py-1 rounded-full text-slate-300" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                      {iv.type.replace(/_/g, ' ')}
                    </span>
                  )}
                  <span className="text-xs px-2 py-1 rounded-full" style={{ color: statusStyle.color, backgroundColor: statusStyle.bg }}>
                    {statusStyle.label}
                  </span>
                </div>

                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {iv.interviewers && Array.isArray(iv.interviewers) && iv.interviewers.length > 0 && (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-slate-400">Panel:</span>
                        {iv.interviewers.slice(0, 3).map((p: any, i: number) => (
                          <span key={i} className="text-xs px-2 py-0.5 rounded-full text-slate-300 ml-1" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                            {typeof p === 'string' ? p : (p.name ?? p.firstName ?? 'Interviewer')}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg font-label transition-colors text-slate-300 hover:text-white"
                      style={{ backgroundColor: 'var(--surface-container-high)' }}
                      onClick={() => setScorecardInterviewId(iv.id)}
                    >
                      <ClipboardList size={12} />
                      Scorecard
                    </button>
                    {iv.meetingLink ? (
                      <a
                        href={iv.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg font-label transition-colors"
                        style={{ color: 'var(--primary)', backgroundColor: 'rgba(0,229,255,0.1)' }}
                      >
                        Join Call <ExternalLink size={10} />
                      </a>
                    ) : (
                      <button
                        disabled
                        className="px-3 py-1.5 text-xs rounded-lg font-label text-slate-500 cursor-not-allowed"
                        style={{ backgroundColor: 'var(--surface-container-high)' }}
                      >
                        Link Pending
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Past */}
      <h3 className="text-xs font-semibold font-headline mb-4 text-slate-400 uppercase tracking-wider">Past Interviews</h3>

      {loadingPast ? (
        <div className="space-y-3">
          <InterviewSkeleton />
        </div>
      ) : past.length === 0 ? (
        <div className="rounded-2xl p-6 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
          <p className="text-sm text-slate-400">No past interviews yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {past.map((iv: any, idx: number) => {
            const candidateName = iv.application
              ? (`${iv.application.user?.firstName ?? ''} ${iv.application.user?.lastName ?? ''}`.trim()) || (iv.application.user?.email ?? 'Candidate')
              : iv.candidateName ?? 'Candidate';
            const jobTitle = iv.application?.job?.title ?? iv.jobTitle ?? 'Position';
            const initial = candidateName[0]?.toUpperCase() ?? 'C';
            const gradient = GRADIENTS[idx % GRADIENTS.length];
            const isCancelled = (iv.status ?? '').toUpperCase() === 'CANCELLED';
            const hasFeedback = !!iv.feedback;

            return (
              <div
                key={iv.id}
                className={`rounded-2xl p-4 border border-white/5 hover:border-white/10 transition-colors ${isCancelled ? 'opacity-60' : ''}`}
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                      {initial}
                    </div>
                    <div>
                      <p className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>
                        {candidateName} · {jobTitle}
                      </p>
                      <p className="text-xs text-slate-400">
                        {iv.type?.replace(/_/g, ' ') ?? 'Interview'} · Completed {formatPastDate(iv.scheduledAt)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${
                      isCancelled
                        ? 'text-red-400 bg-red-400/10'
                        : hasFeedback
                        ? 'text-green-400 bg-green-400/10'
                        : 'text-yellow-400 bg-yellow-400/10'
                    }`}
                  >
                    {isCancelled ? 'Cancelled' : hasFeedback ? 'Scorecard Submitted' : 'Awaiting Scorecard'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
