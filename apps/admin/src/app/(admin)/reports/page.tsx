'use client'

import { useQuery } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { dashboardApi, revenueApi } from '@/lib/api'
import { exportCsv } from '@/lib/csv'

function SkeletonBlock({ h = 'h-7', w = 'w-24' }: { h?: string; w?: string }) {
  return <div className={`${h} ${w} rounded animate-pulse`} style={{ backgroundColor: '#262a31' }} />
}

export default function ReportsPage() {
  const { data: metricsRaw, isLoading: metricsLoading } = useQuery({
    queryKey: ['admin-dashboard-metrics-reports'],
    queryFn: () => dashboardApi.getMetrics().then(r => (r.data as any)?.data ?? r.data),
  })

  const { data: chartsRaw, isLoading: chartsLoading } = useQuery({
    queryKey: ['admin-dashboard-charts-reports'],
    queryFn: () => dashboardApi.getCharts().then(r => (r.data as any)?.data ?? r.data),
  })

  const { data: revenueRaw, isLoading: revenueLoading } = useQuery({
    queryKey: ['admin-revenue-reports'],
    queryFn: () => revenueApi.getMetrics().then(r => (r.data as any)?.data ?? r.data),
  })

  const isLoading = metricsLoading || chartsLoading
  const metrics = metricsRaw ?? {}
  const charts = chartsRaw ?? {}
  const revenue = revenueRaw ?? {}

  const totalUsers = metrics.totalUsers ?? 0
  const placements = metrics.placements ?? 0
  const mrr = revenue.mrr ?? 0
  const churn = revenue.churnRate ?? null

  // Derive activation/conversion from available data
  const cohortData: any[] = charts.cohorts ?? []
  const geoData: any[] = charts.geo ?? []
  const funnelData: any[] = charts.funnel ?? []
  const weeklyData: any[] = charts.weekly ?? []
  const maxWeekly = Math.max(...weeklyData.map((d: any) => d.value ?? d.count ?? 0), 1)

  const topStats = [
    { label: 'Total Registered',   value: totalUsers   ? totalUsers.toLocaleString()  : '—', change: metrics.userGrowth      ?? '', color: '#00E5FF' },
    { label: 'Placements',         value: placements   ? placements.toLocaleString()   : '—', change: metrics.placementGrowth ?? '', color: '#4ade80' },
    { label: 'MRR',                value: mrr          ? `$${(mrr / 1000).toFixed(0)}k` : '—', change: revenue.mrrGrowth      ?? '', color: '#d1bcff' },
    { label: 'Churn Rate',         value: churn != null ? `${churn}%`                  : '—', change: revenue.churnChange     ?? '', color: '#fcd34d' },
  ]

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline text-white">Platform Analytics</h2>
        <p className="text-slate-400 text-sm mt-1 font-label">Cohort retention, funnel performance, and growth metrics</p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {topStats.map((s) => (
          <div key={s.label} className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
            <p className="text-xs text-slate-400 font-label uppercase mb-1">{s.label}</p>
            {isLoading || revenueLoading
              ? <SkeletonBlock />
              : <p className="text-2xl font-bold font-headline" style={{ color: s.color }}>{s.value}</p>
            }
            <p className="text-xs text-green-400 mt-1">{s.change}</p>
          </div>
        ))}
      </div>

      {/* Weekly Growth Chart */}
      <div className="rounded-2xl p-5 border border-white/5 mb-5" style={{ backgroundColor: '#1c2026' }}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold font-headline text-white">Weekly Growth</h3>
          <button onClick={() => exportCsv('weekly-activity', weeklyData)} className="flex items-center gap-1.5 text-xs font-label" style={{ color: '#00E5FF' }}>
            <Download size={12} /> Export →
          </button>
        </div>
        {isLoading ? (
          <div className="flex items-end gap-1 h-32 mb-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex-1 rounded-t animate-pulse" style={{ height: `${30 + i * 10}%`, backgroundColor: '#262a31' }} />
            ))}
          </div>
        ) : weeklyData.length === 0 ? (
          <div className="h-32 flex items-center justify-center">
            <p className="text-sm text-slate-500">No weekly data available</p>
          </div>
        ) : (
          <div className="flex items-end gap-1 h-32 mb-2">
            {weeklyData.map((d: any, i: number) => {
              const h = Math.max(((d.value ?? d.count ?? 0) / maxWeekly) * 100, 4)
              const isLast = i === weeklyData.length - 1
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full rounded-t" style={{ height: `${h}%`, background: isLast ? 'linear-gradient(to top, #00E5FF, rgba(0,229,255,0.4))' : 'linear-gradient(to top, rgba(0,229,255,0.3), rgba(0,229,255,0.6))' }} />
                  <span className="text-xs text-slate-500" style={{ fontSize: '10px' }}>{d.label ?? d.day ?? ''}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        {/* Cohort Retention */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">User Retention Cohorts</h3>
          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <SkeletonBlock key={i} h="h-8" w="w-full" />)}</div>
          ) : cohortData.length === 0 ? (
            <p className="text-sm text-slate-500">No cohort data available from API yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-400 text-xs">
                    <th className="text-left pb-2">Cohort</th>
                    <th className="text-center pb-2">W1</th>
                    <th className="text-center pb-2">M1</th>
                    <th className="text-center pb-2">M3</th>
                    <th className="text-center pb-2">M6</th>
                  </tr>
                </thead>
                <tbody>
                  {cohortData.map((row: any) => (
                    <tr key={row.cohort} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-2 text-slate-300">{row.cohort}</td>
                      <td className="text-center py-2 font-bold text-green-400">{row.w1 ?? '—'}</td>
                      <td className="text-center py-2 font-bold text-[#00E5FF]">{row.m1 ?? '—'}</td>
                      <td className="text-center py-2 font-bold text-[#d1bcff]">{row.m3 ?? '—'}</td>
                      <td className="text-center py-2 font-bold text-[#fcd34d]">{row.m6 ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Geo Distribution */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">Geographic Distribution</h3>
          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3, 4].map(i => <SkeletonBlock key={i} h="h-8" w="w-full" />)}</div>
          ) : geoData.length === 0 ? (
            <p className="text-sm text-slate-500">No geographic data available from API yet</p>
          ) : (
            <div className="space-y-3">
              {geoData.map((g: any, i: number) => {
                const COLORS = ['#00E5FF', '#d1bcff', '#4ade80', '#fcd34d', '#94a3b8']
                const color = g.color ?? COLORS[i % COLORS.length]
                return (
                  <div key={g.country ?? g.name ?? i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">{g.country ?? g.name}</span>
                      <span className="font-bold text-white">{g.pct ?? g.percentage ?? 0}%</span>
                    </div>
                    <div className="h-2 rounded-full" style={{ backgroundColor: '#262a31' }}>
                      <div className="h-full rounded-full" style={{ width: `${g.pct ?? g.percentage ?? 0}%`, backgroundColor: color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Funnel */}
      <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
        <h3 className="font-semibold font-headline text-white mb-4">Funnel Performance</h3>
        {isLoading ? (
          <div className="flex items-end justify-around gap-3 h-32">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex-1 rounded-t animate-pulse" style={{ height: `${i * 20}%`, backgroundColor: '#262a31' }} />
            ))}
          </div>
        ) : funnelData.length === 0 ? (
          <p className="text-sm text-slate-500">No funnel data available from API yet</p>
        ) : (
          <div className="flex items-end justify-around gap-3">
            {funnelData.map((f: any, i: number) => {
              const COLORS = ['#00E5FF', '#00E5FF', '#d1bcff', '#4ade80', '#fcd34d']
              const color = f.color ?? COLORS[i % COLORS.length]
              const maxVal = Math.max(...funnelData.map((d: any) => d.value ?? d.count ?? 0), 1)
              const heightPx = Math.max(((f.value ?? f.count ?? 0) / maxVal) * 120, 12)
              return (
                <div key={f.label ?? i} className="flex flex-col items-center gap-2 flex-1">
                  <p className="text-xs font-bold text-white">{f.value ?? f.count ?? 0}</p>
                  <div className="w-full rounded-t-xl" style={{ height: `${heightPx}px`, background: `linear-gradient(to top, ${color}30, ${color})` }} />
                  <p className="text-xs text-slate-400 text-center">{f.label ?? f.stage}</p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
