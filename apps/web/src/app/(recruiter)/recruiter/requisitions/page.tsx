'use client';

import React from 'react';
import { Plus, Edit, AlertCircle, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const PIPELINE_COLORS = [
  'rgba(0,229,255,0.4)',
  'rgba(0,229,255,0.3)',
  'rgba(209,188,255,0.4)',
  'rgba(209,188,255,0.3)',
  'rgba(245,158,11,0.4)',
  'rgba(16,185,129,0.4)',
];

function ReqSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="flex items-start justify-between mb-3">
        <div className="space-y-2">
          <div className="h-4 w-48 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="h-3 w-64 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
        <div className="h-6 w-16 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
      <div className="flex gap-2 mb-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-6 w-20 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        ))}
      </div>
      <div className="h-2 rounded-full mb-3" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      <div className="flex justify-between">
        <div className="h-4 w-48 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="flex gap-2">
          <div className="h-8 w-24 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="h-8 w-24 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
      </div>
    </div>
  );
}

function getStatusStyle(status: string) {
  const s = (status ?? '').toLowerCase();
  if (s === 'active' || s === 'published' || s === 'open') return { color: '#10b981', bg: 'rgba(16,185,129,0.1)' };
  if (s === 'draft') return { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' };
  if (s === 'paused' || s === 'on hold') return { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' };
  if (s === 'closed' || s === 'filled') return { color: '#475569', bg: 'rgba(71,85,105,0.1)' };
  return { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' };
}

export default function RequisitionsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['requisitions'],
    queryFn: () => api.get('/jobs/my-jobs', { params: { limit: 50 } }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.jobs ?? d?.items ?? d?.requisitions ?? []);
    }),
    staleTime: 60_000,
  });

  const toggleMutation = useMutation({
    mutationFn: (req: any) => {
      const isDraft = (req.status ?? '').toLowerCase() === 'draft';
      const isActive = ['active', 'published', 'open'].includes((req.status ?? '').toLowerCase());
      if (isDraft) return api.post(`/jobs/${req.id}/publish`);
      if (isActive) return api.post(`/jobs/${req.id}/pause`);
      return api.post(`/jobs/${req.id}/publish`);
    },
    onSuccess: () => {
      toast.success('Requisition status updated.');
      queryClient.invalidateQueries({ queryKey: ['requisitions'] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Failed to update requisition.'),
  });

  const requisitions: any[] = Array.isArray(data) ? data : [];

  // Compute summary counts
  const activeCount = requisitions.filter(r => ['active', 'published', 'open'].includes((r.status ?? '').toLowerCase())).length;
  const draftCount = requisitions.filter(r => (r.status ?? '').toLowerCase() === 'draft').length;
  const filledCount = requisitions.filter(r => ['closed', 'filled'].includes((r.status ?? '').toLowerCase())).length;

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Job Requisitions</h2>
          {!isLoading && requisitions.length > 0 && (
            <p className="text-slate-400 text-sm mt-1">
              {activeCount > 0 && <>{activeCount} active</>}
              {draftCount > 0 && <> · {draftCount} draft{draftCount !== 1 ? 's' : ''}</>}
              {filledCount > 0 && <> · {filledCount} filled</>}
            </p>
          )}
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90 self-start sm:self-auto"
          onClick={() => router.push('/recruiter/manage-jobs/new')}
        >
          <Plus size={16} />
          New Requisition
        </button>
      </div>

      {isError && (
        <div className="rounded-2xl p-4 border border-red-500/20 mb-4 flex items-center gap-3" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-400">Failed to load requisitions. Please try refreshing.</p>
        </div>
      )}

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <ReqSkeleton key={i} />)
        ) : requisitions.length === 0 && !isError ? (
          <div className="rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
            <AlertCircle size={28} className="mx-auto mb-3 text-slate-500" />
            <p className="text-slate-400 font-semibold mb-1">No requisitions yet</p>
            <p className="text-xs text-slate-500">Create your first requisition to start hiring.</p>
          </div>
        ) : (
          requisitions.map((req: any) => {
            const statusStyle = getStatusStyle(req.status ?? '');
            const isDraft = (req.status ?? '').toLowerCase() === 'draft';
            const isActive = ['active', 'published', 'open'].includes((req.status ?? '').toLowerCase());

            const title = req.title ?? req.jobTitle ?? 'Untitled Requisition';
            const reqId = req.requisitionNumber ?? req.id?.slice(0, 8).toUpperCase() ?? '';
            const dept = req.department ?? req.dept ?? '';
            const location = req.location ?? req.locationType ?? '';
            const salaryMin = req.salaryMin ?? req.minSalary ?? null;
            const salaryMax = req.salaryMax ?? req.maxSalary ?? null;
            const salaryStr = salaryMin && salaryMax
              ? `$${(salaryMin / 1000).toFixed(0)}–${(salaryMax / 1000).toFixed(0)}k`
              : req.salaryRange ?? req.salary ?? null;
            const skills: string[] = req.requiredSkills ?? req.skills ?? [];
            const totalCandidates = req.applicationCount ?? req.candidateCount ?? req.totalCandidates ?? 0;
            const finalStages = req.finalRoundCount ?? req.finalCandidates ?? 0;

            // Build pipeline stages from applicationsByStatus if available
            const appsByStatus: Record<string, number> = req.applicationsByStatus ?? {};
            const hasPipelineData = Object.keys(appsByStatus).length > 0;
            const pipelineStages = hasPipelineData
              ? Object.entries(appsByStatus).map(([label, count], i) => ({
                  title: `${label}: ${count}`,
                  color: PIPELINE_COLORS[i % PIPELINE_COLORS.length],
                }))
              : null;

            return (
              <div
                key={req.id}
                className={`rounded-2xl p-5 border border-white/5 ${isDraft ? 'opacity-70' : ''}`}
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>{title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {[reqId, dept, location, salaryStr].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <div className="flex gap-2 items-center flex-shrink-0">
                    <span
                      className="text-xs px-2 py-1 rounded-full font-label"
                      style={{ color: statusStyle.color, backgroundColor: statusStyle.bg }}
                    >
                      {(req.status ?? 'Draft').charAt(0).toUpperCase() + (req.status ?? 'Draft').slice(1).toLowerCase()}
                    </span>
                    <button
                      className="text-slate-400 hover:text-white transition-colors"
                      onClick={() => router.push(`/recruiter/manage-jobs/${req.id}/edit`)}
                      aria-label="Edit requisition"
                    >
                      <Edit size={16} />
                    </button>
                  </div>
                </div>

                {skills.length > 0 && (
                  <div className="flex gap-2 mb-4 flex-wrap">
                    {skills.map((skill: string) => (
                      <span
                        key={skill}
                        className="text-xs px-2 py-1 rounded-full text-slate-300"
                        style={{ backgroundColor: 'var(--surface-container-high)' }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {pipelineStages && pipelineStages.length > 0 && (
                  <div className="flex gap-1 mb-3 h-2">
                    {pipelineStages.map((bar, i) => (
                      <div
                        key={i}
                        className={`flex-1 ${i === 0 ? 'rounded-l' : ''} ${i === pipelineStages.length - 1 ? 'rounded-r' : ''}`}
                        style={{ backgroundColor: bar.color }}
                        title={bar.title}
                      />
                    ))}
                  </div>
                )}

                {!isDraft ? (
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="text-xs text-slate-400">
                      {totalCandidates} total candidates{finalStages > 0 && (
                        <> · <span style={{ color: '#00E5FF' }}>{finalStages} in final stages</span></>
                      )}
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      <button
                        className="px-3 py-1.5 text-xs rounded-xl font-label transition-colors text-slate-300 hover:opacity-80"
                        style={{ backgroundColor: 'var(--surface-container-high)' }}
                        onClick={() => router.push(`/recruiter/pipeline?job=${req.id}`)}
                      >
                        View Pipeline
                      </button>
                      <button
                        className="px-3 py-1.5 text-xs rounded-xl font-label transition-colors"
                        style={{ color: 'var(--primary)', backgroundColor: 'rgba(0,229,255,0.1)' }}
                        onClick={() => router.push(`/recruiter/outreach?req=${req.id}`)}
                      >
                        Boost with OpenHire AI
                      </button>
                      {isActive && (
                        <button
                          className="px-3 py-1.5 text-xs rounded-xl font-label transition-colors text-slate-400 hover:opacity-80 disabled:opacity-40"
                          style={{ backgroundColor: 'var(--surface-container-high)' }}
                          onClick={() => toggleMutation.mutate(req)}
                          disabled={toggleMutation.isPending}
                        >
                          {toggleMutation.isPending ? <Loader2 size={12} className="animate-spin" /> : 'Pause'}
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <button
                      className="px-3 py-1.5 text-xs bg-[#00E5FF] text-[#001f24] font-bold rounded-xl font-label hover:opacity-90 disabled:opacity-50"
                      onClick={() => toggleMutation.mutate(req)}
                      disabled={toggleMutation.isPending}
                    >
                      {toggleMutation.isPending ? <Loader2 size={12} className="animate-spin" /> : 'Publish'}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
