'use client'

import { useQuery } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { revenueApi, subscriptionsApi } from '@/lib/api'
import { exportCsv } from '@/lib/csv'

function SkeletonBlock({ h = 'h-7', w = 'w-24' }: { h?: string; w?: string }) {
  return <div className={`${h} ${w} rounded animate-pulse`} style={{ backgroundColor: '#262a31' }} />
}

function formatCurrency(v: number) {
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}k`
  return `$${v}`
}

const TIER_COLORS: Record<string, string> = {
  STARTER: '#00E5FF',
  PROFESSIONAL: '#d1bcff',
  ENTERPRISE: '#4ade80',
  FREE: '#94a3b8',
}

export default function SubscriptionsPage() {
  const { data: metricsRaw, isLoading: metricsLoading } = useQuery({
    queryKey: ['admin-revenue-investor'],
    queryFn: () => revenueApi.getMetrics().then(r => (r.data as any)?.data ?? r.data),
  })

  const { data: subsRaw, isLoading: subsLoading } = useQuery({
    queryKey: ['admin-subscriptions'],
    queryFn: () => subscriptionsApi.list(1, 20).then(r => {
      const raw = (r.data as any)?.data ?? r.data
      return Array.isArray(raw) ? { items: raw, total: raw.length } : raw
    }),
  })

  const metrics = metricsRaw ?? {}
  const subscriptions: any[] = subsRaw?.subscriptions ?? subsRaw?.items ?? []
  const totalSubs = subsRaw?.total ?? subscriptions.length

  const kpis = [
    { label: 'ARR',          value: metrics.arr          != null ? formatCurrency(metrics.arr)          : '—', change: metrics.arrGrowth   ?? '', color: '#00E5FF' },
    { label: 'MRR',          value: metrics.mrr          != null ? formatCurrency(metrics.mrr)          : '—', change: metrics.mrrGrowth   ?? '', color: '#dfe2eb' },
    { label: 'Churn Rate',   value: metrics.churnRate    != null ? `${metrics.churnRate}%`              : '—', change: metrics.churnChange ?? '', color: '#4ade80' },
    { label: 'Paid Users',   value: totalSubs != null ? totalSubs.toLocaleString()                      : '—', change: 'Active subscribers',       color: '#d1bcff' },
  ]

  const monthlyChart: any[] = metrics.monthly ?? []
  const maxBar = Math.max(...monthlyChart.map((d: any) => d.value ?? d.amount ?? 0), 1)

  const tierBreakdown: any[] = metrics.byTier ?? []

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline text-white">Investor Dashboard</h2>
          <p className="text-slate-400 text-sm mt-1 font-label">Board-ready metrics · Subscription overview</p>
        </div>
        <button onClick={() => exportCsv('subscriptions', subscriptions)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold font-label self-start sm:self-auto" style={{ backgroundColor: '#00E5FF', color: '#001f24' }}>
          <Download size={15} /> Export Board Deck
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
            <p className="text-xs text-slate-400 font-label uppercase mb-1">{kpi.label}</p>
            {metricsLoading
              ? <SkeletonBlock />
              : <p className="text-2xl font-bold font-headline" style={{ color: kpi.color }}>{kpi.value}</p>
            }
            <p className="text-xs text-green-400 mt-1">{kpi.change}</p>
          </div>
        ))}
      </div>

      {/* ARR Chart */}
      {(metricsLoading || monthlyChart.length > 0) && (
        <div className="rounded-2xl p-5 border border-white/5 mb-5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">MRR Growth Trajectory</h3>
          {metricsLoading ? (
            <div className="flex items-end gap-2 h-32 mb-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex-1 rounded-t animate-pulse" style={{ height: `${30 + i * 10}%`, backgroundColor: '#262a31' }} />
              ))}
            </div>
          ) : (
            <div className="flex items-end gap-2 h-32 mb-2">
              {monthlyChart.map((d: any, i: number) => {
                const h = Math.max(((d.value ?? d.amount ?? 0) / maxBar) * 100, 4)
                const isLast = i === monthlyChart.length - 1
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full rounded-t" style={{ height: `${h}%`, background: isLast ? 'linear-gradient(to top, #00E5FF, rgba(0,229,255,0.4))' : 'linear-gradient(to top, rgba(0,229,255,0.3), rgba(0,229,255,0.5))' }} />
                    <span className="text-xs text-slate-500" style={{ fontSize: '10px' }}>{d.label ?? d.month ?? ''}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Tier Breakdown + Subscriptions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">Revenue by Tier</h3>
          {metricsLoading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <SkeletonBlock key={i} h="h-10" w="w-full" />)}</div>
          ) : tierBreakdown.length === 0 ? (
            <p className="text-sm text-slate-500">No tier data available</p>
          ) : (
            <div className="space-y-3">
              {tierBreakdown.map((t: any) => (
                <div key={t.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">{t.name}</span>
                    <span className="font-bold" style={{ color: '#00E5FF' }}>{formatCurrency(t.value ?? t.amount ?? 0)} ({t.percentage ?? t.pct ?? 0}%)</span>
                  </div>
                  <div className="h-3 rounded-full" style={{ backgroundColor: '#262a31' }}>
                    <div className="h-full rounded-full bg-[#00E5FF]" style={{ width: `${t.percentage ?? t.pct ?? 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">Recent Subscriptions</h3>
          {subsLoading ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <SkeletonBlock key={i} h="h-8" w="w-full" />)}</div>
          ) : subscriptions.length === 0 ? (
            <p className="text-sm text-slate-500">No subscription data available</p>
          ) : (
            <div className="space-y-2">
              {subscriptions.slice(0, 8).map((s: any, i: number) => {
                const tier = s.tier ?? s.plan ?? 'FREE'
                const color = TIER_COLORS[tier] ?? '#94a3b8'
                const userName = s.user?.name ?? s.user?.email ?? s.userId ?? '—'
                return (
                  <div key={s.id ?? i} className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: '#262a31' }}>
                    <div>
                      <p className="text-xs font-semibold text-white">{userName}</p>
                      <p className="text-xs text-slate-400">{s.startDate ? new Date(s.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '—'}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: `${color}20`, color }}>
                      {tier}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Unit Economics placeholder */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          { label: 'CAC',     value: metrics.cac     != null ? `$${metrics.cac}`     : '—', sub: 'Cost to acquire a user' },
          { label: 'LTV',     value: metrics.ltv     != null ? `$${metrics.ltv}`     : '—', sub: 'Avg lifetime value' },
          { label: 'LTV/CAC', value: metrics.ltvCac  != null ? `${metrics.ltvCac}x`  : '—', sub: 'Efficiency ratio' },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl p-5 border border-white/5 text-center" style={{ backgroundColor: '#1c2026' }}>
            <p className="text-xs text-slate-400 font-label uppercase mb-1">{m.label}</p>
            {metricsLoading
              ? <SkeletonBlock h="h-7" w="w-16" />
              : <p className="text-2xl font-bold font-headline text-white">{m.value}</p>
            }
            <p className="text-xs text-slate-500 mt-1">{m.sub}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
