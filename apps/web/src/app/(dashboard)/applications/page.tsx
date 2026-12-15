'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { applicationsApi, api } from '@/lib/api';

// Map backend statuses → kanban columns
const COLUMNS = [
  { key: 'APPLIED',              label: 'Applied',      color: '#94a3b8', borderColor: 'border-white/5' },
  { key: 'UNDER_REVIEW',         label: 'Under Review', color: '#f59e0b', borderColor: 'border-yellow-500/20' },
  { key: 'INTERVIEW_SCHEDULED',  label: 'Interviews',   color: '#00E5FF', borderColor: 'border-[#00E5FF]/20' },
  { key: 'INTERVIEW_COMPLETED',  label: 'Final Round',  color: '#d1bcff', borderColor: 'border-purple-500/20' },
  { key: 'OFFER_EXTENDED',       label: 'Offers',       color: '#10b981', borderColor: 'border-green-500/30' },
  { key: 'REJECTED',             label: 'Rejected',     color: '#ef4444', borderColor: 'border-white/5' },
];

const GRADIENTS = [
  'from-blue-400 to-blue-600', 'from-blue-600 to-indigo-700', 'from-green-500 to-emerald-600',
  'from-purple-500 to-purple-800', 'from-orange-400 to-red-500', 'from-teal-400 to-cyan-600',
];

function ColumnSkeleton({ color }: { color: string }) {
  return (
    <div className="flex-1" style={{ minWidth: '160px' }}>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
        <div className="h-3 w-20 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
      {[1, 2].map(i => (
        <div key={i} className="rounded-xl p-3 mb-2 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg" style={{ backgroundColor: 'var(--surface-container-high)' }} />
            <div className="space-y-1">
              <div className="h-2.5 w-24 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
              <div className="h-2 w-16 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
            </div>
          </div>
          <div className="h-2 w-28 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
      ))}
    </div>
  );
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return `${diff}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function ApplicationsPage() {
  const queryClient = useQueryClient();
  const [withdrawingId, setWithdrawingId] = React.useState<string | null>(null);

  const withdrawMutation = useMutation({
    mutationFn: (id: string) => api.delete('/applications/' + id + '/withdraw'),
    onSuccess: () => {
      toast.success('Application withdrawn successfully');
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      setWithdrawingId(null);
    },
    onError: () => {
      toast.error('Failed to withdraw application');
      setWithdrawingId(null);
    },
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['applications', 'kanban'],
    queryFn: () => applicationsApi.getMyApplications({ limit: 200 }).then(r => {
      const raw = (r.data as any)?.data ?? r.data;
      return Array.isArray(raw) ? raw : (raw?.applications ?? raw?.items ?? []);
    }),
  });

  const applications: any[] = data ?? [];

  // Group by status
  const grouped: Record<string, any[]> = {};
  for (const col of COLUMNS) grouped[col.key] = [];
  for (const app of applications) {
    const status = app.status?.toUpperCase() ?? 'APPLIED';
    const col = COLUMNS.find(c => c.key === status) ?? COLUMNS[0];
    grouped[col.key] = [...(grouped[col.key] ?? []), app];
  }

  // Stats from actual data
  const stats = COLUMNS.map(col => ({
    value: String(grouped[col.key]?.length ?? 0),
    label: col.label,
    color: col.color,
  }));

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Application Tracker</h2>
          <p className="text-slate-400 text-sm mt-1">Full-cycle view of your job search pipeline</p>
        </div>
        <Link
          href="/discover"
          className="flex items-center gap-2 px-4 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90 self-start sm:self-auto"
        >
          <Plus size={16} />
          Add Application
        </Link>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-3 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl p-3 text-center border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <p className="text-2xl font-bold font-headline" style={{ color: s.color }}>
              {isLoading ? '—' : s.value}
            </p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Error state */}
      {isError && (
        <div className="rounded-2xl p-8 text-center border border-red-500/20" style={{ backgroundColor: 'rgba(239,68,68,0.05)' }}>
          <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
          <p className="text-white font-semibold mb-1">Failed to load applications</p>
          <p className="text-slate-400 text-sm">Please try refreshing the page.</p>
        </div>
      )}

      {/* Kanban board */}
      {!isError && (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4" style={{ minWidth: '1100px' }}>
            {isLoading
              ? COLUMNS.map(col => <ColumnSkeleton key={col.key} color={col.color} />)
              : COLUMNS.map((col) => {
                  const cards = grouped[col.key] ?? [];
                  return (
                    <div key={col.key} className="flex-1" style={{ minWidth: '160px' }}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: col.color }} />
                        <span className="text-xs font-semibold font-label uppercase tracking-wider text-slate-400">{col.label}</span>
                        <span className="ml-auto text-xs px-2 py-0.5 rounded-full text-slate-400" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                          {cards.length}
                        </span>
                      </div>

                      {cards.length === 0 ? (
                        <div className="rounded-xl p-3 border border-dashed border-white/10 text-center">
                          <p className="text-xs text-slate-600">Empty</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {cards.map((app: any, i: number) => {
                            const gradient = GRADIENTS[i % GRADIENTS.length];
                            const companyName = app.job?.company?.name ?? app.company ?? '?';
                            const initial = companyName.charAt(0).toUpperCase();
                            const isRejected = col.key === 'REJECTED';

                            return (
                              <div
                                key={app.id}
                                className={`rounded-xl p-3 cursor-pointer transition-colors border ${col.borderColor} ${isRejected ? 'opacity-60' : ''}`}
                                style={{ backgroundColor: 'var(--surface-container)' }}
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  {app.job?.company?.logo ? (
                                    <img src={app.job.company.logo} alt={companyName} className="w-7 h-7 rounded-lg object-cover" />
                                  ) : (
                                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xs font-bold`}>
                                      {initial}
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-xs font-semibold" style={{ color: 'var(--on-surface)' }}>{app.job?.title ?? 'Unknown Role'}</p>
                                    <p className="text-xs text-slate-400">{companyName}</p>
                                  </div>
                                </div>
                                <p className="text-xs" style={{ color: col.color }}>
                                  {app.appliedAt ? `Applied ${formatDate(app.appliedAt)}` : app.updatedAt ? formatDate(app.updatedAt) : ''}
                                </p>
                                {app.nextAction && (
                                  <p className="text-xs text-slate-400 mt-0.5">{app.nextAction}</p>
                                )}
                                {(['APPLIED', 'UNDER_REVIEW'].includes(app.status?.toUpperCase())) && (
                                  <button
                                    className="text-xs text-red-400 hover:text-red-300 mt-2 font-label disabled:opacity-50"
                                    disabled={withdrawingId === app.id}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (window.confirm('Are you sure you want to withdraw this application?')) {
                                        setWithdrawingId(app.id);
                                        withdrawMutation.mutate(app.id);
                                      }
                                    }}
                                  >
                                    {withdrawingId === app.id ? 'Withdrawing...' : 'Withdraw'}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
          </div>
        </div>
      )}

      {/* Empty state when no applications at all */}
      {!isLoading && !isError && applications.length === 0 && (
        <div className="text-center py-16">
          <p className="text-white font-semibold mb-2">No applications yet</p>
          <p className="text-slate-400 text-sm mb-6">Start applying to jobs to track your progress here.</p>
          <Link href="/discover" className="inline-flex items-center gap-2 px-6 py-3 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm">
            <Plus size={16} /> Browse Jobs
          </Link>
        </div>
      )}
    </div>
  );
}
