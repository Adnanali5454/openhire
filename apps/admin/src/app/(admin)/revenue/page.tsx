'use client'

import { useQuery } from '@tanstack/react-query'
import { Download, TrendingUp } from 'lucide-react'
import { revenueApi } from '@/lib/api'
import { exportCsv } from '@/lib/csv'

function formatCurrency(value: number) {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}k`
  return `$${value}`
}

function SkeletonBlock({ h = 'h-4', w = 'w-24' }: { h?: string; w?: string }) {
  return <div className={`${h} ${w} rounded animate-pulse`} style={{ backgroundColor: '#262a31' }} />
}

export default function RevenuePage() {
  const { data: metricsRaw, isLoading } = useQuery({
    queryKey: ['admin-revenue'],
    queryFn: () => revenueApi.getMetrics().then(r => (r.data as any)?.data ?? r.data),
  })

  const { data: paymentsRaw, isLoading: paymentsLoading } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => revenueApi.getPaymentRecords(1, 10).then(r => {
      const raw = (r.data as any)?.data ?? r.data
      return Array.isArray(raw) ? raw : (raw?.payments ?? raw?.records ?? raw?.items ?? [])
    }),
  })

  const metrics = metricsRaw ?? {}
  const transactions: any[] = paymentsRaw ?? []

  const kpis = [
    { label: 'MRR',             value: metrics.mrr             != null ? formatCurrency(metrics.mrr)             : '—', change: metrics.mrrGrowth   ?? '', color: '#d1bcff' },
    { label: 'ARR',             value: metrics.arr             != null ? formatCurrency(metrics.arr)             : '—', change: metrics.arrGrowth   ?? '', color: '#00E5FF' },
    { label: 'Placement Fees',  value: metrics.placementFees   != null ? formatCurrency(metrics.placementFees)   : '—', change: 'This month',                color: '#4ade80' },
    { label: 'Churn Rate',      value: metrics.churnRate       != null ? `${metrics.churnRate}%`                 : '—', change: metrics.churnChange ?? '', color: '#fcd34d' },
  ]

  const tiers: any[] = metrics.byTier ?? []
  const streams: any[] = metrics.byStream ?? []
  const monthlyChart: any[] = metrics.monthly ?? []
  const maxBar = Math.max(...monthlyChart.map((d: any) => d.value ?? d.amount ?? 0), 1)

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline text-white">Revenue Dashboard</h2>
        <p className="text-slate-400 text-sm mt-1 font-label">MRR, ARR, and monetization breakdown</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
            <p className="text-xs text-slate-400 font-label uppercase mb-2">{kpi.label}</p>
            {isLoading
              ? <SkeletonBlock h="h-7" w="w-20" />
              : <p className="text-2xl font-bold font-headline" style={{ color: kpi.color }}>{kpi.value}</p>
            }
            <p className="text-xs mt-1 text-green-400">{kpi.change}</p>
          </div>
        ))}
      </div>

      {/* MRR Chart */}
      <div className="rounded-2xl p-5 border border-white/5 mb-5" style={{ backgroundColor: '#1c2026' }}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold font-headline text-white">MRR Trend</h3>
          {metrics.mrrGrowth && (
            <div className="flex items-center gap-2 text-xs text-green-400">
              <TrendingUp size={13} /> {metrics.mrrGrowth}
            </div>
          )}
        </div>
        {isLoading ? (
          <div className="flex items-end gap-3 h-32 mb-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex-1 rounded-t animate-pulse" style={{ height: `${40 + i * 8}%`, backgroundColor: '#262a31' }} />
            ))}
          </div>
        ) : monthlyChart.length === 0 ? (
          <div className="h-32 flex items-center justify-center">
            <p className="text-sm text-slate-500">No trend data available</p>
          </div>
        ) : (
          <div className="flex items-end gap-3 h-32 mb-2">
            {monthlyChart.map((d: any, i: number) => {
              const h = Math.max(((d.value ?? d.amount ?? 0) / maxBar) * 100, 4)
              const isLast = i === monthlyChart.length - 1
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full rounded-t" style={{ height: `${h}%`, background: isLast ? 'linear-gradient(to top, #00E5FF, rgba(0,229,255,0.4))' : 'linear-gradient(to top, rgba(0,229,255,0.3), rgba(0,229,255,0.6))' }} />
                  <span className="text-xs text-slate-500">{d.label ?? d.month ?? ''}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Revenue Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">Revenue by Tier</h3>
          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <SkeletonBlock key={i} h="h-10" w="w-full" />)}</div>
          ) : tiers.length === 0 ? (
            <p className="text-sm text-slate-500">No tier breakdown available</p>
          ) : (
            <div className="space-y-3">
              {tiers.map((t: any) => (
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
          <h3 className="font-semibold font-headline text-white mb-4">Revenue by Stream</h3>
          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <SkeletonBlock key={i} h="h-10" w="w-full" />)}</div>
          ) : streams.length === 0 ? (
            <p className="text-sm text-slate-500">No stream breakdown available</p>
          ) : (
            <div className="space-y-3">
              {streams.map((s: any, i: number) => {
                const COLORS = ['#4ade80', '#00E5FF', '#fb923c', '#d1bcff']
                const color = COLORS[i % COLORS.length]
                return (
                  <div key={s.name}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">{s.name}</span>
                      <span className="font-bold text-white">{formatCurrency(s.value ?? s.amount ?? 0)}</span>
                    </div>
                    <div className="h-3 rounded-full" style={{ backgroundColor: '#262a31' }}>
                      <div className="h-full rounded-full" style={{ width: `${s.percentage ?? s.pct ?? 50}%`, backgroundColor: color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ backgroundColor: '#1c2026' }}>
        <div className="flex justify-between items-center px-6 py-4 border-b border-white/5" style={{ backgroundColor: '#262a31' }}>
          <h3 className="font-semibold font-headline text-white">Recent Transactions</h3>
          <button onClick={() => exportCsv('transactions', transactions)} className="flex items-center gap-1.5 text-xs font-label" style={{ color: '#00E5FF' }}>
            <Download size={12} /> Export →
          </button>
        </div>
        {paymentsLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => <SkeletonBlock key={i} h="h-12" w="w-full" />)}
          </div>
        ) : transactions.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No transactions found</p>
        ) : (
          <div className="divide-y divide-white/5">
            {transactions.map((tx: any, i: number) => (
              <div key={tx.id ?? i} className="flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors">
                <div>
                  <p className="text-xs font-semibold text-white">{tx.description ?? tx.desc ?? tx.type ?? 'Payment'}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tx.createdAt ? new Date(tx.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''}
                    {tx.customer && ` · ${tx.customer}`}
                  </p>
                </div>
                <span className="text-xs font-bold" style={{ color: (tx.amount ?? 0) < 0 ? '#ef4444' : '#4ade80' }}>
                  {(tx.amount ?? 0) < 0 ? '-' : '+'}${Math.abs(tx.amount ?? (tx.amountCents != null ? tx.amountCents / 100 : 0)).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
