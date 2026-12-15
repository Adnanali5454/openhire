'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Calendar, Clock, Video, MapPin, X } from 'lucide-react'
import { interviewsApi } from '@/lib/api'

/* ── Interview Detail Modal ───────────────────────────────────────── */
function InterviewDetailModal({ interview, onClose }: { interview: any; onClose: () => void }) {
  const candidateName = interview.candidateName ?? interview.candidate?.name ?? interview.candidate?.firstName ?? 'Unknown'
  const jobTitle = interview.jobTitle ?? interview.job?.title ?? '—'
  const company = interview.company ?? interview.job?.company?.name ?? '—'
  const scheduledAt = interview.scheduledAt ?? interview.startTime ?? interview.date
  const fields = [
    { label: 'Candidate', value: candidateName },
    { label: 'Job Title', value: jobTitle },
    { label: 'Company', value: company },
    { label: 'Type', value: interview.type ?? 'VIDEO' },
    { label: 'Status', value: interview.status ?? 'SCHEDULED' },
    { label: 'Scheduled', value: scheduledAt ? new Date(scheduledAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—' },
    { label: 'Duration', value: interview.duration ? `${interview.duration} min` : '—' },
    { label: 'Location / Link', value: interview.meetingLink ?? interview.location ?? '—' },
    { label: 'Interviewer', value: interview.interviewerName ?? interview.interviewer?.name ?? '—' },
    { label: 'Notes', value: interview.notes ?? '—' },
    { label: 'Interview ID', value: interview.id },
  ]
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md mx-4 rounded-2xl border border-white/10 p-6 max-h-[80vh] overflow-y-auto" style={{ backgroundColor: '#1c2026' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold font-headline text-white">Interview Details</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={18} /></button>
        </div>
        <div className="space-y-3">
          {fields.map(f => (
            <div key={f.label} className="flex justify-between items-start gap-3">
              <span className="text-xs text-slate-400 font-label uppercase tracking-wider shrink-0">{f.label}</span>
              <span className="text-xs text-slate-200 text-right break-all">{f.value}</span>
            </div>
          ))}
        </div>
        <button onClick={onClose} className="mt-5 w-full py-2 rounded-xl text-sm font-bold font-label" style={{ backgroundColor: '#262a31', color: '#94a3b8' }}>Close</button>
      </div>
    </div>
  )
}

const STATUS_STYLE: Record<string, { bg: string; text: string }> = {
  SCHEDULED:  { bg: 'rgba(0,229,255,0.1)',   text: '#00E5FF' },
  COMPLETED:  { bg: 'rgba(74,222,128,0.1)',  text: '#4ade80' },
  CANCELLED:  { bg: 'rgba(239,68,68,0.1)',   text: '#fca5a5' },
  RESCHEDULED:{ bg: 'rgba(245,158,11,0.1)',  text: '#fcd34d' },
  NO_SHOW:    { bg: 'rgba(239,68,68,0.1)',   text: '#fca5a5' },
}

const TYPE_ICON: Record<string, any> = {
  VIDEO: Video,
  IN_PERSON: MapPin,
  PHONE: Clock,
}

function SkeletonRow() {
  return (
    <div className="grid grid-cols-6 px-6 py-4 items-center animate-pulse min-w-[800px]">
      {[200, 150, 120, 100, 120, 80].map((w, i) => (
        <div key={i} className="h-3 rounded" style={{ width: `${w * 0.6}px`, backgroundColor: '#262a31' }} />
      ))}
    </div>
  )
}

export default function InterviewsPage() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [selectedInterview, setSelectedInterview] = useState<any>(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-interviews', page, statusFilter],
    queryFn: () => interviewsApi.list(page, 20, statusFilter || undefined).then(r => {
      const raw = (r.data as any)?.data ?? r.data
      return Array.isArray(raw) ? { interviews: raw, total: raw.length, totalPages: 1 } : raw
    }),
  })

  const cancelMutation = useMutation({
    mutationFn: (id: string) => interviewsApi.cancel(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-interviews'] }),
  })

  const interviews: any[] = data?.interviews ?? data?.items ?? []
  const total: number = data?.total ?? interviews.length
  const totalPages: number = data?.totalPages ?? 1

  const filtered = search
    ? interviews.filter(i => {
        const text = `${i.candidateName ?? ''} ${i.jobTitle ?? ''} ${i.company ?? ''} ${i.candidate?.name ?? ''}`.toLowerCase()
        return text.includes(search.toLowerCase())
      })
    : interviews

  const stats = [
    { label: 'Total',      value: total,                                                        color: '#00E5FF' },
    { label: 'Scheduled',  value: interviews.filter(i => i.status === 'SCHEDULED').length,      color: '#d1bcff' },
    { label: 'Completed',  value: interviews.filter(i => i.status === 'COMPLETED').length,      color: '#4ade80' },
    { label: 'Cancelled',  value: interviews.filter(i => i.status === 'CANCELLED').length,      color: '#fca5a5' },
  ]

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline text-white">Interviews</h2>
        <p className="text-slate-400 text-sm mt-1 font-label">All scheduled and completed interviews across the platform</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
            <p className="text-xs text-slate-400 font-label uppercase mb-1">{s.label}</p>
            {isLoading
              ? <div className="h-7 w-16 rounded animate-pulse" style={{ backgroundColor: '#262a31' }} />
              : <p className="text-2xl font-bold font-headline" style={{ color: s.color }}>{s.value}</p>
            }
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="w-full text-sm rounded-xl py-2.5 pl-9 pr-4 outline-none font-label"
            style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.05)', color: '#dfe2eb' }}
            placeholder="Search by candidate, job, or company..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="text-sm rounded-xl px-4 py-2.5 outline-none font-label"
          style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.05)', color: '#cbd5e1' }}
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
        >
          <option value="">All Status</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="RESCHEDULED">Rescheduled</option>
          <option value="NO_SHOW">No Show</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/5 overflow-x-auto" style={{ backgroundColor: '#1c2026' }}>
        <div className="grid grid-cols-6 px-6 py-3 border-b border-white/5 text-xs text-slate-400 font-label uppercase tracking-wider min-w-[800px]" style={{ backgroundColor: '#262a31' }}>
          <span className="col-span-2">Candidate / Job</span>
          <span>Type</span>
          <span>Scheduled</span>
          <span>Status</span>
          <span>Actions</span>
        </div>
        <div className="divide-y divide-white/5">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
            : filtered.length === 0
              ? <p className="p-8 text-center text-sm text-slate-500">No interviews found</p>
              : filtered.map((iv: any) => {
                  const candidateName = iv.candidateName ?? iv.candidate?.name ?? iv.candidate?.firstName ?? 'Unknown'
                  const jobTitle = iv.jobTitle ?? iv.job?.title ?? '—'
                  const company = iv.company ?? iv.job?.company?.name ?? '—'
                  const statusStyle = STATUS_STYLE[iv.status] ?? STATUS_STYLE.SCHEDULED
                  const TypeIcon = TYPE_ICON[iv.type] ?? Calendar
                  const scheduledAt = iv.scheduledAt ?? iv.startTime ?? iv.date
                  return (
                    <div key={iv.id} className="grid grid-cols-6 px-6 py-4 items-center hover:bg-white/[0.02] transition-colors min-w-[800px]">
                      <div className="col-span-2">
                        <p className="text-sm font-semibold text-white">{candidateName}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{jobTitle} · {company}</p>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-300">
                        <TypeIcon size={13} className="text-slate-500" />
                        {iv.type ?? 'VIDEO'}
                      </div>
                      <div className="text-xs text-slate-400">
                        {scheduledAt
                          ? new Date(scheduledAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
                          : '—'
                        }
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full w-fit font-label"
                        style={{ backgroundColor: statusStyle.bg, color: statusStyle.text }}>
                        {iv.status ?? 'SCHEDULED'}
                      </span>
                      <div className="flex items-center gap-3">
                        <button className="text-xs font-label" style={{ color: '#00E5FF' }} onClick={() => setSelectedInterview(iv)}>View</button>
                        {iv.status === 'SCHEDULED' && (
                          <button
                            className="text-xs font-label text-red-400"
                            onClick={() => {
                              if (confirm(`Cancel this interview for ${candidateName}?`)) {
                                cancelMutation.mutate(iv.id)
                              }
                            }}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })
          }
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-slate-400 font-label">Showing {filtered.length} of {total} interviews</p>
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

      {/* Modal */}
      {selectedInterview && <InterviewDetailModal interview={selectedInterview} onClose={() => setSelectedInterview(null)} />}
    </div>
  )
}
