'use client';

import React from 'react';
import { TrendingUp, Users, Eye, MessageSquare, Loader2, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';

function StatSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="h-3 w-24 rounded mb-4" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      <div className="h-8 w-16 rounded mb-2" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      <div className="h-2.5 w-20 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
    </div>
  );
}

export default function AnalyticsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['analytics', 'job-seeker-full'],
    queryFn: () => analyticsApi.getJobSeekerDashboard().then((r: any) => r.data?.data ?? r.data),
    staleTime: 60_000,
  });

  const analytics = data ?? {};
  const appsByStatus: Record<string, number> = analytics.applicationsByStatus ?? {};
  const totalApplications = analytics.totalApplications ?? 0;
  const interviewCount = appsByStatus['INTERVIEW_SCHEDULED'] ?? 0;
  const responseRate = analytics.responseRate ?? 0;
  const offerCount = appsByStatus['OFFER_EXTENDED'] ?? 0;

  // Build funnel from real data
  const funnelStages = [
    { label: 'Applied', count: appsByStatus['APPLIED'] ?? 0, color: '#94a3b8' },
    { label: 'Under Review', count: appsByStatus['UNDER_REVIEW'] ?? 0, color: '#f59e0b' },
    { label: 'Interview', count: appsByStatus['INTERVIEW_SCHEDULED'] ?? 0, color: '#00E5FF' },
    { label: 'Completed', count: appsByStatus['INTERVIEW_COMPLETED'] ?? 0, color: '#d1bcff' },
    { label: 'Offer', count: appsByStatus['OFFER_EXTENDED'] ?? 0, color: '#10b981' },
    { label: 'Rejected', count: appsByStatus['REJECTED'] ?? 0, color: '#ef4444' },
  ];
  const maxCount = Math.max(...funnelStages.map(s => s.count), 1);

  const kpis = [
    { label: 'Applications', value: totalApplications, icon: TrendingUp, color: 'var(--primary)' },
    { label: 'Interviews', value: interviewCount, icon: Users, color: '#d1bcff' },
    { label: 'Response Rate', value: `${responseRate}%`, icon: Eye, color: '#10b981' },
    { label: 'Offers', value: offerCount, icon: MessageSquare, color: '#f59e0b' },
  ];

  if (isError) {
    return (
      <div className="p-4 md:p-8">
        <h2 className="text-xl md:text-2xl font-bold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Your Analytics</h2>
        <div className="rounded-2xl p-8 border border-red-500/20 flex items-center gap-3" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={20} className="text-red-400 flex-shrink-0" />
          <p className="text-red-400 text-sm">Failed to load analytics. Please try refreshing.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Your Analytics</h2>
        <p className="text-slate-400 text-sm mt-1">Track your job search progress</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
          : kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl p-5 border border-white/5"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-slate-400 font-label uppercase tracking-wider">{kpi.label}</span>
                <kpi.icon size={18} style={{ color: kpi.color }} />
              </div>
              <p className="text-3xl font-bold font-headline" style={{ color: kpi.color }}>{kpi.value}</p>
            </div>
          ))}
      </div>

      {/* Application Funnel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
          <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Application Funnel</h3>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-4 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
              ))}
            </div>
          ) : totalApplications === 0 ? (
            <p className="text-sm text-slate-500 italic">No applications yet. Start applying to see your funnel.</p>
          ) : (
            <div className="space-y-3">
              {funnelStages.map((stage) => (
                <div key={stage.label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-400">{stage.label}</span>
                    <span className="text-xs font-semibold" style={{ color: stage.color }}>{stage.count}</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.max((stage.count / maxCount) * 100, stage.count > 0 ? 4 : 0)}%`, backgroundColor: stage.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Breakdown */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
          <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Application Status Breakdown</h3>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-4 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
              ))}
            </div>
          ) : totalApplications === 0 ? (
            <p className="text-sm text-slate-500 italic">No application data yet.</p>
          ) : (
            <div className="space-y-2">
              {funnelStages.filter(s => s.count > 0).map((stage) => (
                <div key={stage.label} className="flex justify-between text-xs">
                  <span className="text-slate-400">{stage.label}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                      <div className="h-full rounded-full" style={{ width: `${(stage.count / totalApplications) * 100}%`, backgroundColor: stage.color }} />
                    </div>
                    <span className="font-semibold w-6 text-right" style={{ color: stage.color }}>{stage.count}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Response rate */}
          {!isLoading && totalApplications > 0 && (
            <div className="mt-5 pt-4 border-t border-white/5">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-400">Response Rate</span>
                <span className="font-bold" style={{ color: '#10b981' }}>{responseRate}%</span>
              </div>
              <div className="h-2 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                <div className="h-full rounded-full" style={{ width: `${responseRate}%`, backgroundColor: '#10b981' }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Empty state if no data at all */}
      {!isLoading && totalApplications === 0 && (
        <div className="rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
          <TrendingUp size={32} className="mx-auto mb-3 text-slate-500" />
          <p className="text-white font-semibold mb-1">No analytics data yet</p>
          <p className="text-slate-400 text-sm">Start applying to jobs to see your search analytics here.</p>
        </div>
      )}
    </div>
  );
}
