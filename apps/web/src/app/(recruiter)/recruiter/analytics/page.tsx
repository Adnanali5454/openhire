'use client';

import React from 'react';
import { AlertCircle, TrendingDown, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';

function StatSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="h-3 w-24 rounded mb-4" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      <div className="h-8 w-20 rounded mb-2" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      <div className="h-2.5 w-28 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
    </div>
  );
}

function BarSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5, 6, 7].map(i => (
        <div key={i} className="animate-pulse">
          <div className="flex justify-between mb-1">
            <div className="h-2.5 w-20 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
            <div className="h-2.5 w-8 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          </div>
          <div className="h-2 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
      ))}
    </div>
  );
}

const FUNNEL_COLORS = ['#00E5FF', '#00E5FF', '#d1bcff', '#d1bcff', '#f59e0b', '#10b981', '#059669'];
const SOURCE_COLORS = ['#00E5FF', '#d1bcff', '#10b981', '#f59e0b', '#94a3b8'];

export default function RecruiterAnalyticsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['analytics', 'recruiter-full'],
    queryFn: () => analyticsApi.getRecruiterDashboard().then((r: any) => r.data?.data ?? r.data),
    staleTime: 60_000,
  });

  const analytics = data ?? {};

  // KPIs
  const timeToHire = analytics.averageTimeToHire ?? analytics.timeToHire ?? null;
  const offerAcceptRate = analytics.offerAcceptRate ?? analytics.acceptanceRate ?? null;
  const costPerHire = analytics.costPerHire ?? analytics.avgCostPerHire ?? null;
  const candidateNps = analytics.candidateNps ?? analytics.npsScore ?? null;

  // Funnel from applicationsByStatus or funnelData
  const appsByStatus: Record<string, number> = analytics.applicationsByStatus ?? {};
  const funnelRaw: any[] = analytics.funnelData ?? analytics.hiringFunnel ?? [];
  const funnelStages = funnelRaw.length > 0
    ? funnelRaw.map((s: any, i: number) => ({
        label: s.label ?? s.stage ?? s.name ?? `Stage ${i + 1}`,
        count: s.count ?? s.value ?? 0,
        pct: s.pct ?? s.percentage ?? s.percent ?? 0,
        color: FUNNEL_COLORS[i % FUNNEL_COLORS.length],
      }))
    : Object.keys(appsByStatus).length > 0
    ? Object.entries(appsByStatus).map(([label, count], i) => ({
        label,
        count: count as number,
        pct: 0, // will compute below
        color: FUNNEL_COLORS[i % FUNNEL_COLORS.length],
      }))
    : [];

  // Compute percentages relative to max if not provided
  const maxCount = Math.max(...funnelStages.map(s => s.count), 1);
  const computedFunnel = funnelStages.map(s => ({
    ...s,
    pct: s.pct > 0 ? s.pct : Math.round((s.count / maxCount) * 100),
  }));

  // Time to hire trend
  const tthTrend: any[] = analytics.timeToHireTrend ?? analytics.tthTrend ?? [];
  const maxTTH = Math.max(...tthTrend.map((t: any) => t.days ?? t.value ?? 0), 1);

  // Source breakdown
  const sourceRaw: any[] = analytics.sourceBreakdown ?? analytics.candidateSources ?? [];
  const sourcesWithColors = sourceRaw.map((s: any, i: number) => ({
    source: s.source ?? s.name ?? s.label ?? `Source ${i + 1}`,
    count: s.count ?? s.value ?? 0,
    pct: s.pct ?? s.percentage ?? s.percent ?? 0,
    color: SOURCE_COLORS[i % SOURCE_COLORS.length],
  }));

  // Offer stats
  const offersExtended = analytics.offersExtended ?? analytics.totalOffers ?? null;
  const offersAccepted = analytics.offersAccepted ?? null;
  const offersDeclined = analytics.offersDeclined ?? null;
  const avgNegotiationDays = analytics.avgNegotiationTime ?? analytics.negotiationDays ?? null;

  const offerPct = offerAcceptRate !== null
    ? (typeof offerAcceptRate === 'string' ? parseFloat(offerAcceptRate) : offerAcceptRate)
    : null;

  const kpis = [
    {
      label: 'Time to Hire',
      value: timeToHire !== null ? `${typeof timeToHire === 'number' ? timeToHire.toFixed(1) : timeToHire} days` : '—',
      color: '#00E5FF',
    },
    {
      label: 'Offer Accept Rate',
      value: offerAcceptRate !== null ? `${typeof offerAcceptRate === 'number' ? offerAcceptRate.toFixed(0) : offerAcceptRate}%` : '—',
      color: '#10b981',
    },
    {
      label: 'Cost per Hire',
      value: costPerHire !== null ? `$${typeof costPerHire === 'number' ? costPerHire.toLocaleString() : costPerHire}` : '—',
      color: '#d1bcff',
    },
    {
      label: 'Candidate NPS',
      value: candidateNps !== null ? `${candidateNps}` : '—',
      color: '#f59e0b',
    },
  ];

  if (isError) {
    return (
      <div className="p-4 md:p-8">
        <h2 className="text-xl md:text-2xl font-bold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Hiring Analytics</h2>
        <div className="rounded-2xl p-8 border border-red-500/20 flex items-center gap-3" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={20} className="text-red-400 flex-shrink-0" />
          <p className="text-red-400 text-sm">Failed to load analytics. Please try refreshing.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Hiring Analytics</h2>
        <p className="text-slate-400 text-sm mt-1">Real-time insights across your entire hiring operation</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
          : kpis.map((kpi) => (
            <div key={kpi.label} className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
              <p className="text-xs text-slate-400 font-label uppercase tracking-wider mb-2">{kpi.label}</p>
              <p className="text-2xl font-bold font-headline" style={{ color: kpi.color }}>{kpi.value}</p>
            </div>
          ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 mb-5">
        {/* Hiring funnel */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
          <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Hiring Funnel</h3>
          {isLoading ? (
            <BarSkeleton />
          ) : computedFunnel.length === 0 ? (
            <p className="text-sm text-slate-500 italic">No funnel data available yet.</p>
          ) : (
            <div className="space-y-3">
              {computedFunnel.map((stage) => (
                <div key={stage.label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-400">{stage.label}</span>
                    <span className="text-xs font-semibold" style={{ color: 'var(--on-surface)' }}>{stage.count}</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.max(stage.pct, stage.count > 0 ? 3 : 0)}%`, backgroundColor: stage.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Time-to-Hire Trend */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
          <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Time to Hire Trend</h3>
          {isLoading ? (
            <div className="h-36 animate-pulse rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          ) : tthTrend.length === 0 ? (
            <p className="text-sm text-slate-500 italic">No trend data available yet.</p>
          ) : (
            <div className="flex items-end gap-3 h-36">
              {tthTrend.map((point: any, i: number) => {
                const val = point.days ?? point.value ?? 0;
                const label = point.month ?? point.label ?? point.period ?? `P${i + 1}`;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs text-slate-400">{val}</span>
                    <div
                      className="w-full rounded-t"
                      style={{
                        height: `${(val / maxTTH) * 100}%`,
                        background: 'linear-gradient(to top, #00E5FF, rgba(0,229,255,0.3))',
                        minHeight: '4px',
                      }}
                    />
                    <span className="text-xs text-slate-500">{label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
        {/* Source Breakdown */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
          <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Candidate Source Breakdown</h3>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="h-2.5 w-20 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                  <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                  <div className="h-2.5 w-16 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                </div>
              ))}
            </div>
          ) : sourcesWithColors.length === 0 ? (
            <p className="text-sm text-slate-500 italic">No source data available yet.</p>
          ) : (
            <div className="space-y-3">
              {sourcesWithColors.map((src) => {
                const maxSrc = Math.max(...sourcesWithColors.map(s => s.count), 1);
                const pct = src.pct > 0 ? src.pct : Math.round((src.count / maxSrc) * 100);
                return (
                  <div key={src.source} className="flex items-center gap-3">
                    <span className="text-xs w-20 text-slate-400 truncate">{src.source}</span>
                    <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                      <div className="h-full rounded-full" style={{ width: `${Math.max(pct, src.count > 0 ? 3 : 0)}%`, backgroundColor: src.color }} />
                    </div>
                    <span className="text-xs text-slate-400 w-12 text-right">{src.count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Offer Acceptance */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
          <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Offer Acceptance Rate</h3>
          {isLoading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-32 h-32 rounded-full animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
              <div className="w-full space-y-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex justify-between animate-pulse">
                    <div className="h-2.5 w-28 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                    <div className="h-2.5 w-10 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center mb-4">
                <div className="relative w-32 h-32">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--surface-container-high)" strokeWidth="3" />
                    <circle
                      cx="18" cy="18" r="15.9" fill="none" stroke="#10b981" strokeWidth="3"
                      strokeDasharray={`${offerPct ?? 0} 100`} strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold font-headline text-green-400">
                      {offerPct !== null ? `${offerPct.toFixed(0)}%` : '—'}
                    </span>
                    <span className="text-xs text-slate-400">accepted</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Offers extended', value: offersExtended !== null ? String(offersExtended) : '—', color: 'var(--primary)' },
                  { label: 'Offers accepted', value: offersAccepted !== null ? String(offersAccepted) : '—', color: '#10b981' },
                  { label: 'Offers declined', value: offersDeclined !== null ? String(offersDeclined) : '—', color: '#ef4444' },
                  { label: 'Avg. negotiation time', value: avgNegotiationDays !== null ? `${avgNegotiationDays} days` : '—', color: '#f59e0b' },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between text-xs">
                    <span className="text-slate-400">{item.label}</span>
                    <span className="font-semibold" style={{ color: item.color }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Empty state if no data at all */}
      {!isLoading && !isError && Object.keys(analytics).length === 0 && (
        <div className="mt-6 rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
          <TrendingUp size={32} className="mx-auto mb-3 text-slate-500" />
          <p className="text-white font-semibold mb-1">No analytics data yet</p>
          <p className="text-slate-400 text-sm">Post jobs and start hiring to see your analytics here.</p>
        </div>
      )}
    </div>
  );
}
