'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Clock, CheckCircle2, Search } from 'lucide-react'
import { auditApi } from '@/lib/api'

const SEVERITY_CONFIG: Record<string, { color: string; bg: string; border: string; dot: string; label: string }> = {
  critical: { color: '#fca5a5', bg: '#1c2026', border: 'rgba(239,68,68,0.3)', dot: '#ef4444', label: 'Critical' },
  warning:  { color: '#fcd34d', bg: '#1c2026', border: 'rgba(245,158,11,0.3)', dot: '#fcd34d', label: 'Warning' },
  info:     { color: '#d1bcff', bg: '#1c2026', border: 'rgba(209,188,255,0.3)', dot: '#d1bcff', label: 'Info' },
  error:    { color: '#fca5a5', bg: '#1c2026', border: 'rgba(239,68,68,0.3)', dot: '#ef4444', label: 'Error' },
}

function getSeverity(entry: any): string {
  if (entry.severity) return entry.severity.toLowerCase()
  if (entry.level) return entry.level.toLowerCase()
  const action = (entry.action ?? entry.description ?? '').toLowerCase()
  if (action.includes('delete') || action.includes('ban') || action.includes('suspend')) return 'critical'
  if (action.includes('warn') || action.includes('flag') || action.includes('update')) return 'warning'
  return 'info'
}

function formatRelative(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function AuditPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const { data: auditData, isLoading } = useQuery({
    queryKey: ['admin-audit', page],
    queryFn: () => auditApi.list(page, 20).then(r => {
      const raw = (r.data as any)?.data ?? r.data
      return Array.isArray(raw) ? { logs: raw, total: raw.length } : raw
    }),
  })

  const logs: any[] = auditData?.logs ?? auditData?.items ?? []
  const total: number = auditData?.total ?? logs.length
  const totalPages: number = auditData?.totalPages ?? 1

  const filtered = search
    ? logs.filter(e => {
        const text = `${e.action ?? ''} ${e.description ?? ''} ${e.adminName ?? ''} ${e.admin?.name ?? ''}`.toLowerCase()
        return text.includes(search.toLowerCase())
      })
    : logs

  const counts = { critical: 0, warning: 0, info: 0 }
  filtered.forEach(e => {
    const s = getSeverity(e)
    if (s === 'critical' || s === 'error') counts.critical++
    else if (s === 'warning') counts.warning++
    else counts.info++
  })

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline text-white">System Alerts</h2>
        <p className="text-slate-400 text-sm mt-1 font-label">
          {isLoading ? 'Loading…' : `${total} total audit entries`}
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Critical', count: counts.critical, color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)', icon: AlertTriangle },
          { label: 'Warning',  count: counts.warning,  color: '#fcd34d', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)', icon: Clock },
          { label: 'Info',     count: counts.info,     color: '#d1bcff', bg: 'rgba(209,188,255,0.1)', border: 'rgba(209,188,255,0.2)', icon: CheckCircle2 },
        ].map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="rounded-2xl p-4 border flex items-center gap-3" style={{ backgroundColor: s.bg, borderColor: s.border }}>
              <Icon size={20} style={{ color: s.color }} />
              <div>
                {isLoading
                  ? <div className="h-7 w-8 rounded animate-pulse mb-1" style={{ backgroundColor: '#262a31' }} />
                  : <p className="text-xl font-bold font-headline" style={{ color: s.color }}>{s.count}</p>
                }
                <p className="text-xs text-slate-400">{s.label} alerts</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          className="w-full text-sm rounded-xl py-2.5 pl-9 pr-4 outline-none font-label"
          style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.05)', color: '#dfe2eb' }}
          placeholder="Search audit log…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Entries */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: '#1c2026' }}>
              <div className="h-4 w-48 rounded mb-3" style={{ backgroundColor: '#262a31' }} />
              <div className="h-3 w-full rounded mb-2" style={{ backgroundColor: '#262a31' }} />
              <div className="h-3 w-3/4 rounded" style={{ backgroundColor: '#262a31' }} />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl p-8 text-center border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <p className="text-slate-500 text-sm">No audit log entries found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry: any, i: number) => {
            const severity = getSeverity(entry)
            const cfg = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG.info
            const adminName = entry.adminName ?? entry.admin?.name ?? 'System'
            const action = entry.action ?? entry.description ?? '—'
            const timeStr = entry.createdAt ? formatRelative(entry.createdAt) : ''
            return (
              <div key={entry.id ?? i} className="rounded-2xl p-5 border" style={{ backgroundColor: cfg.bg, borderColor: cfg.border }}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.dot, boxShadow: severity === 'critical' ? `0 0 6px ${cfg.dot}` : undefined }} />
                    <span className="text-sm font-semibold font-headline" style={{ color: cfg.color }}>{action}</span>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                    <span className="text-xs text-slate-500 font-label">{timeStr}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-label"
                      style={{ backgroundColor: `${cfg.dot}20`, color: cfg.color }}>{cfg.label}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 ml-4.5">
                  By <span className="text-slate-300">{adminName}</span>
                  {entry.targetId && <> · Target: <span className="font-mono text-slate-400">{entry.targetId}</span></>}
                  {entry.metadata && typeof entry.metadata === 'object' && Object.keys(entry.metadata).length > 0 && (
                    <> · <span className="font-mono">{JSON.stringify(entry.metadata)}</span></>
                  )}
                </p>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-5">
          <p className="text-xs text-slate-400 font-label">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className="w-8 h-8 rounded-lg text-xs font-label transition-colors"
                style={p === page ? { backgroundColor: '#00E5FF', color: '#001f24', fontWeight: 700 } : { backgroundColor: '#262a31', color: '#94a3b8' }}>
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
