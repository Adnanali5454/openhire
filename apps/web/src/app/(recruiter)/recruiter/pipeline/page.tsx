'use client';

import React, { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { UserPlus, AlertCircle, Loader2, X } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationsApi } from '@/lib/api';
import { toast } from 'sonner';

const GRADIENTS = [
  'from-[#00E5FF] to-blue-600',
  'from-purple-500 to-[#7000ff]',
  'from-green-500 to-emerald-700',
  'from-indigo-500 to-indigo-700',
  'from-teal-400 to-cyan-600',
  'from-orange-400 to-amber-600',
  'from-pink-500 to-rose-600',
  'from-blue-400 to-indigo-600',
];

// Columns map to the real Prisma ApplicationStatus enum. `statuses` lists every
// backend status that belongs in the column (so no candidate ever disappears),
// and `next` is the status the "Move" button advances a candidate to.
const STAGES: { key: string; label: string; color: string; statuses: string[]; next?: string }[] = [
  { key: 'APPLIED', label: 'Applied', color: '#94a3b8', statuses: ['APPLIED'], next: 'UNDER_REVIEW' },
  { key: 'UNDER_REVIEW', label: 'Under Review', color: '#f59e0b', statuses: ['UNDER_REVIEW'], next: 'SHORTLISTED' },
  { key: 'SHORTLISTED', label: 'Shortlisted', color: '#eab308', statuses: ['SHORTLISTED', 'ASSESSMENT'], next: 'INTERVIEW_SCHEDULED' },
  { key: 'INTERVIEW', label: 'Interview', color: '#00E5FF', statuses: ['INTERVIEW_SCHEDULED', 'INTERVIEW_COMPLETED'], next: 'OFFER_EXTENDED' },
  { key: 'OFFER', label: 'Offer', color: '#d1bcff', statuses: ['OFFER_EXTENDED', 'OFFER_ACCEPTED', 'OFFER_DECLINED'], next: 'HIRED' },
  { key: 'HIRED', label: 'Hired', color: '#10b981', statuses: ['HIRED'] },
  { key: 'REJECTED', label: 'Rejected', color: '#ef4444', statuses: ['REJECTED', 'WITHDRAWN'] },
];

const STATUS_LABEL: Record<string, string> = {
  UNDER_REVIEW: 'Under Review', SHORTLISTED: 'Shortlisted', INTERVIEW_SCHEDULED: 'Interview',
  OFFER_EXTENDED: 'Offer', HIRED: 'Hired',
};

function PipelineSkeleton() {
  return (
    <div className="flex gap-3" style={{ minWidth: '1000px' }}>
      {STAGES.slice(0, 5).map((s) => (
        <div key={s.key} className="flex-1" style={{ minWidth: '150px' }}>
          <div className="h-5 w-24 rounded mb-3 animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="space-y-2">
            {[1, 2].map(i => (
              <div key={i} className="h-20 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PipelinePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [selectedJob, setSelectedJob] = useState(searchParams.get('job') ?? '');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addEmail, setAddEmail] = useState('');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['applications', 'pipeline', selectedJob],
    queryFn: () => applicationsApi.getApplications({
      limit: 100,
      jobId: selectedJob || undefined,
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
      queryClient.invalidateQueries({ queryKey: ['applications', 'pipeline'] });
      toast.success('Candidate moved successfully');
    },
    onError: () => toast.error('Failed to update candidate status'),
  });

  const applications: any[] = Array.isArray(data) ? data : [];

  // Group applications by column (each column catches several backend statuses)
  const byStage = STAGES.reduce<Record<string, any[]>>((acc, s) => {
    acc[s.key] = applications.filter((app: any) => s.statuses.includes((app.status ?? 'APPLIED').toUpperCase()));
    return acc;
  }, {});

  const totalActive = applications.filter((a: any) => !['REJECTED', 'WITHDRAWN'].includes((a.status ?? '').toUpperCase())).length;

  // Unique jobs from applications for filter dropdown
  const jobs = Array.from(
    new Map(
      applications
        .filter((a: any) => a.job?.id)
        .map((a: any) => [a.job.id, a.job])
    ).values()
  );

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Hiring Pipeline</h2>
          <p className="text-slate-400 text-sm mt-1">
            {isLoading ? 'Loading…' : <><span style={{ color: 'var(--primary)' }}>{totalActive}</span> active candidates across all stages</>}
          </p>
        </div>
        <div className="flex gap-2 sm:gap-3 flex-shrink-0">
          {jobs.length > 0 && (
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="border border-white/10 rounded-xl px-4 py-2 text-sm outline-none font-label text-slate-300"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <option value="">All Requisitions</option>
              {jobs.map((job: any) => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
            </select>
          )}
          <button
            className="flex items-center gap-2 px-4 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90"
            onClick={() => setShowAddModal(true)}
          >
            <UserPlus size={16} />
            Add Candidate
          </button>
        </div>
      </div>

      {/* Error */}
      {isError && (
        <div className="rounded-2xl p-4 border border-red-500/20 mb-4 flex items-center gap-2" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-400">Failed to load pipeline.</p>
        </div>
      )}

      {/* Kanban board */}
      <div className="overflow-x-auto pb-4">
        {isLoading ? (
          <PipelineSkeleton />
        ) : applications.length === 0 ? (
          <div className="rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
            <AlertCircle size={28} className="mx-auto mb-3 text-slate-500" />
            <p className="text-slate-400">No candidates in pipeline yet.</p>
            <p className="text-xs text-slate-500 mt-1">Candidates will appear here as they apply to your open requisitions.</p>
          </div>
        ) : (
          <div className="flex gap-3" style={{ minWidth: `${STAGES.length * 175}px` }}>
            {STAGES.map((stage) => {
              const cards = byStage[stage.key] ?? [];
              return (
                <div key={stage.key} className="flex-1" style={{ minWidth: '160px' }}>
                  <div className="flex items-center gap-1.5 mb-3">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: stage.color }} />
                    <span className="text-xs font-label text-slate-400 uppercase tracking-wider truncate">{stage.label}</span>
                    <span
                      className="ml-auto text-xs px-1.5 py-0.5 rounded-full text-slate-400 flex-shrink-0"
                      style={{ backgroundColor: 'var(--surface-container-high)' }}
                    >
                      {cards.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {cards.map((app: any, idx: number) => {
                      const user = app.user ?? app.applicant ?? {};
                      // Recruiter application responses nest name fields under user.profile
                      const firstName = user.profile?.firstName ?? user.firstName ?? '';
                      const lastName = user.profile?.lastName ?? user.lastName ?? '';
                      const name = (`${firstName} ${lastName}`.trim()) || (user.email ?? 'Candidate');
                      const initial = name[0]?.toUpperCase() ?? 'C';
                      const gradient = GRADIENTS[idx % GRADIENTS.length];
                      const jobTitle = app.job?.title ?? 'Position';
                      const nextStatus = stage.next;

                      return (
                        <div
                          key={app.id}
                          className="rounded-xl p-3 cursor-pointer transition-colors border border-white/5 hover:border-[#00E5FF]/20"
                          style={{ backgroundColor: 'var(--surface-container)' }}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                              {initial}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold truncate" style={{ color: 'var(--on-surface)' }}>{name}</p>
                              <p className="text-xs text-slate-400 truncate">{jobTitle}</p>
                            </div>
                          </div>
                          {nextStatus && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatusMutation.mutate({ id: app.id, status: nextStatus });
                              }}
                              disabled={updateStatusMutation.isPending}
                              className="w-full text-xs py-1 rounded-lg font-label transition-colors disabled:opacity-50"
                              style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: 'var(--primary)' }}
                            >
                              {updateStatusMutation.isPending ? <Loader2 size={10} className="animate-spin mx-auto" /> : `Move to ${STATUS_LABEL[nextStatus] ?? nextStatus} →`}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Candidate Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
          <div className="rounded-2xl p-6 border border-white/10 w-full max-w-md mx-4" style={{ backgroundColor: '#1c2026' }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold font-headline text-white">Add Candidate</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white"><X size={18} /></button>
            </div>
            <p className="text-sm text-slate-400 mb-4">Enter the candidate's email to invite them to apply or add them to the pipeline.</p>
            <input
              type="email"
              placeholder="candidate@example.com"
              value={addEmail}
              onChange={(e) => setAddEmail(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-white/10 outline-none text-slate-200 placeholder-slate-500 mb-4"
              style={{ backgroundColor: '#0a0e14' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && addEmail.trim()) {
                  router.push(`/recruiter/candidates?invite=${encodeURIComponent(addEmail.trim())}`);
                  setShowAddModal(false);
                  setAddEmail('');
                }
              }}
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (!addEmail.trim()) { toast.error('Please enter an email address.'); return; }
                  router.push(`/recruiter/candidates?invite=${encodeURIComponent(addEmail.trim())}`);
                  setShowAddModal(false);
                  setAddEmail('');
                }}
                className="flex-1 py-2.5 text-sm rounded-xl font-bold hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
              >
                Add to Pipeline
              </button>
              <button
                onClick={() => { setShowAddModal(false); setAddEmail(''); }}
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
