'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Users, Briefcase, DollarSign, Brain, AlertTriangle, Bot, Download, RefreshCw, Flag, Tag } from 'lucide-react'
import { dashboardApi } from '@/lib/api'

const QUICK_ACTIONS = [
  { icon: Bot, label: 'Deploy AI Agent', color: '#d1bcff', href: '/ai-health' },
  { icon: Download, label: 'Export Report', color: '#00E5FF', href: '/reports' },
  { icon: RefreshCw, label: 'Update Oracle', color: '#4ade80', href: '/ai-health' },
  { icon: Flag, label: 'Feature Flags', color: '#fb923c', href: '/settings' },
  { icon: Tag, label: 'Edit Pricing', color: '#f472b6', href: '/settings' },
  { icon: Users, label: 'Vet Partners', color: '#fcd34d', href: '/companies' },
]

const ROLE_COLORS: Record<string, string> = {
  JOB_SEEKER: '#00E5FF', RECRUITER: '#d1bcff', CAREER_COUNSELOR: '#fcd34d', ADMIN: '#4ade80',
}

function SkeletonBlock({ h = 'h-4', w = 'w-24' }: { h?: string; w?: string }) {
  return <div className={`${h} ${w} rounded animate-pulse`} style={{ backgroundColor: '#262a31' }} />
}

function formatValue(v: number) {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}k`;
  return String(v);
}

export default function DashboardPage() {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ['admin-dashboard-metrics'],
    queryFn: () => dashboardApi.getMetrics().then(r => (r.data as any)?.data ?? r.data),
  })

  const { data: charts } = useQuery({
    queryKey: ['admin-dashboard-charts'],
    queryFn: () => dashboardApi.getCharts().then(r => (r.data as any)?.data ?? r.data),
  })

  const kpis = [
    { label: 'Total Users',     value: metrics?.totalUsers     != null ? formatValue(metrics.totalUsers)     : '—', change: metrics?.userGrowth   ?? '', color: '#00E5FF', icon: Users },
    { label: 'Placements',      value: metrics?.placements      != null ? formatValue(metrics.placements)     : '—', change: metrics?.placementGrowth ?? '', color: '#4ade80', icon: Briefcase },
    { label: 'MRR',             value: metrics?.mrr             != null ? `$${formatValue(metrics.mrr)}`      : '—', change: metrics?.mrrGrowth    ?? '', color: '#d1bcff', icon: DollarSign },
    { label: 'Oracle Accuracy', value: metrics?.oracleAccuracy  != null ? `${metrics.oracleAccuracy}%`       : '—', change: metrics?.biasScore    != null ? `Bias: ${metrics.biasScore}%` : '', color: '#00E5FF', icon: Brain },
  ]

  const weeklyData: any[] = charts?.weekly ?? []
  const systemHealth: any[] = charts?.systemHealth ?? metrics?.systemHealth ?? []
  const alerts: any[] = charts?.alerts ?? metrics?.alerts ?? []
  const recentLogins: any[] = metrics?.recentLogins ?? []

  const maxBar = Math.max(...weeklyData.map((d: any) => d.value ?? d.count ?? 0), 1)

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline text-white">Ecosystem Intelligence</h2>
        <p className="text-slate-400 text-sm mt-1 font-label">Real-time platform health</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div key={kpi.label} className="rounded-2xl p-5 border border-white/5 hover:border-white/15 transition-colors" style={{ backgroundColor: '#1c2026' }}>
              <div className="flex justify-between mb-2">
                <span className="text-xs text-slate-400 font-label uppercase">{kpi.label}</span>
                <Icon size={18} style={{ color: kpi.color }} />
              </div>
              {isLoading
                ? <SkeletonBlock h="h-8" w="w-20" />
                : <p className="text-3xl font-bold font-headline" style={{ color: kpi.color }}>{kpi.value}</p>
              }
              <p className="text-xs text-green-400 mt-1">{kpi.change}</p>
            </div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        {/* Growth Chart */}
        <div className="col-span-1 lg:col-span-2 rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold font-headline text-white">Platform Growth</h3>
            <div className="flex gap-2">
              <button className="text-xs rounded-full px-3 py-1 font-label" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>7D</button>
              <button className="text-xs rounded-full px-3 py-1 font-label text-slate-400" style={{ backgroundColor: '#262a31' }}>30D</button>
            </div>
          </div>
          {isLoading ? (
            <div className="flex items-end gap-1 h-32 mb-3">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="flex-1 rounded-t animate-pulse" style={{ height: `${40 + Math.random() * 50}%`, backgroundColor: '#262a31' }} />
              ))}
            </div>
          ) : weeklyData.length > 0 ? (
            <div className="flex items-end gap-1 h-32 mb-3">
              {weeklyData.map((d: any, i: number) => {
                const h = Math.max(((d.value ?? d.count ?? 0) / maxBar) * 100, 4)
                const isLast = i === weeklyData.length - 1
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full rounded-t" style={{ height: `${h}%`, background: isLast ? 'linear-gradient(to top, #00E5FF, rgba(0,229,255,0.4))' : 'linear-gradient(to top, rgba(0,229,255,0.3), rgba(0,229,255,0.6))' }} />
                    <span className="text-xs" style={{ color: isLast ? '#00E5FF' : '#64748b', fontSize: '10px' }}>{d.label ?? d.day ?? ''}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="h-32 flex items-center justify-center">
              <p className="text-sm text-slate-500">No chart data available</p>
            </div>
          )}
        </div>

        {/* System Health */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">System Health</h3>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <SkeletonBlock key={i} h="h-4" w="w-full" />)}
            </div>
          ) : systemHealth.length === 0 ? (
            <p className="text-sm text-slate-500">No health data available</p>
          ) : (
            <div className="space-y-3">
              {systemHealth.map((s: any) => (
                <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.status === 'healthy' || s.status === 'green' ? '#4ade80' : '#fcd34d' }} />
                    <span className="text-xs text-white">{s.name}</span>
                  </div>
                  <span className="text-xs font-bold" style={{ color: s.status === 'healthy' || s.status === 'green' ? '#4ade80' : '#fcd34d' }}>{s.uptime ?? s.latency ?? '—'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Alerts + Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        {/* Alerts */}
        <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(239,68,68,0.2)' }}>
          <div className="flex justify-between mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle size={14} className="text-red-400" />
              <h3 className="font-semibold font-headline text-white">Active Alerts</h3>
            </div>
            <Link href="/audit" className="text-xs font-bold" style={{ color: '#00E5FF' }}>All →</Link>
          </div>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2].map(i => <SkeletonBlock key={i} h="h-14" w="w-full" />)}
            </div>
          ) : alerts.length === 0 ? (
            <p className="text-sm text-slate-500 py-2">No active alerts</p>
          ) : (
            <div className="space-y-2">
              {alerts.slice(0, 3).map((alert: any, i: number) => (
                <div key={i} className="p-3 rounded-xl" style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
                  <p className="text-xs font-semibold text-red-300">{alert.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{alert.description ?? alert.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-center gap-2 p-3 rounded-xl text-xs font-label hover:bg-white/5 transition-colors text-left"
                  style={{ backgroundColor: '#262a31' }}
                >
                  <Icon size={14} style={{ color: action.color }} />
                  <span className="text-slate-300">{action.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      {/* Recent Logins */}
      <div className="rounded-2xl border border-white/5 overflow-x-auto" style={{ backgroundColor: '#1c2026' }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5" style={{ backgroundColor: '#262a31' }}>
          <h3 className="font-semibold font-headline text-white">Recent Logins</h3>
          <Link href="/users" className="text-xs font-label" style={{ color: '#00E5FF' }}>View All →</Link>
        </div>
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => <SkeletonBlock key={i} h="h-10" w="w-full" />)}
          </div>
        ) : recentLogins.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No recent login data available</p>
        ) : (
          <div className="divide-y divide-white/5">
            {recentLogins.map((user: any) => {
              const name = user.firstName ? `${user.firstName} ${user.lastName ?? ''}`.trim() : user.name ?? 'Unknown'
              const roleColor = ROLE_COLORS[user.role] ?? '#94a3b8'
              const initials = name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()
              return (
                <div key={user.id ?? user.email} className="grid grid-cols-4 px-6 py-3 items-center hover:bg-white/[0.02] transition-colors min-w-[500px]">
                  <div className="flex items-center gap-2 col-span-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: `${roleColor}30` }}>
                      {initials}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">{name}</p>
                      <p className="text-xs text-slate-400">{user.email}</p>
                    </div>
                  </div>
                  <span className="text-xs" style={{ color: roleColor }}>{user.role?.replace(/_/g, ' ') ?? '—'}</span>
                  <span className="text-xs text-slate-400">{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—'}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
