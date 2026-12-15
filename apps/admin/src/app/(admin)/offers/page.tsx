'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, DollarSign, X } from 'lucide-react'
import { offersApi } from '@/lib/api'

/* ── Offer Detail Modal ───────────────────────────────────────────── */
function OfferDetailModal({ offer, onClose }: { offer: any; onClose: () => void }) {
  const candidateName = offer.candidateName ?? offer.candidate?.name ?? offer.candidate?.firstName ?? 'Unknown'
  const jobTitle = offer.jobTitle ?? offer.job?.title ?? '—'
  const company = offer.company ?? offer.job?.company?.name ?? '—'
  const salary = formatSalary(offer.salaryMin, offer.salaryMax ?? offer.salary)
  const sentAt = offer.sentAt ?? offer.createdAt
  const fields = [
    { label: 'Candidate', value: candidateName },
    { label: 'Candidate Email', value: offer.candidateEmail ?? offer.candidate?.email ?? '—' },
    { label: 'Job Title', value: jobTitle },
    { label: 'Company', value: company },
    { label: 'Salary', value: salary },
    { label: 'Status', value: offer.status ?? 'SENT' },
    { label: 'Sent Date', value: sentAt ? new Date(sentAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—' },
    { label: 'Expiry Date', value: offer.expiresAt ? new Date(offer.expiresAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—' },
    { label: 'Start Date', value: offer.startDate ? new Date(offer.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—' },
    { label: 'Benefits', value: offer.benefits ?? '—' },
    { label: 'Notes', value: offer.notes ?? '—' },
    { label: 'Offer ID', value: offer.id },
  ]
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md mx-4 rounded-2xl border border-white/10 p-6 max-h-[80vh] overflow-y-auto" style={{ backgroundColor: '#1c2026' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold font-headline text-white">Offer Details</h3>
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
  DRAFT:     { bg: 'rgba(148,163,184,0.1)', text: '#94a3b8' },
  SENT:      { bg: 'rgba(0,229,255,0.1)',   text: '#00E5FF' },
  ACCEPTED:  { bg: 'rgba(74,222,128,0.1)', text: '#4ade80' },
  DECLINED:  { bg: 'rgba(239,68,68,0.1)',  text: '#fca5a5' },
  EXPIRED:   { bg: 'rgba(245,158,11,0.1)', text: '#fcd34d' },
  WITHDRAWN: { bg: 'rgba(148,163,184,0.1)', text: '#94a3b8' },
}

function formatSalary(min?: number, max?: number, currency = 'USD') {
  if (!min && !max) return '—'
  const fmt = (v: number) => v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`
  if (min && max) return `${fmt(min)} – ${fmt(max)}`
  return fmt(min ?? max ?? 0)
}

function SkeletonRow() {
  return (
    <div className="grid grid-cols-6 px-6 py-4 items-center animate-pulse min-w-[800px]">
      {[1, 2, 3, 4, 5, 6].map(i => (
        <div key={i} className="h-3 w-24 rounded" style={{ backgroundColor: '#262a31' }} />
      ))}
    </div>
  )
}

export default function OffersPage() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [selectedOffer, setSelectedOffer] = useState<any>(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-offers', page, statusFilter],
    queryFn: () => offersApi.list(page, 20, statusFilter || undefined).then(r => {
      const raw = (r.data as any)?.data ?? r.data
      return Array.isArray(raw) ? { offers: raw, total: raw.length, totalPages: 1 } : raw
    }),
  })

  const withdrawMutation = useMutation({
    mutationFn: (id: string) => offersApi.withdraw(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-offers'] }),
  })

  const offers: any[] = data?.offers ?? data?.items ?? []
  const total: number = data?.total ?? offers.length
  const totalPages: number = data?.totalPages ?? 1

  const filtered = search
    ? offers.filter(o => {
        const text = `${o.candidateName ?? ''} ${o.jobTitle ?? ''} ${o.company ?? ''} ${o.candidate?.name ?? ''}`.toLowerCase()
        return text.includes(search.toLowerCase())
      })
    : offers

  const totalValue = offers
    .filter(o => o.status === 'ACCEPTED')
    .reduce((sum, o) => sum + (o.salaryMax ?? o.salary ?? 0), 0)

  const stats = [
    { label: 'Total Offers',   value: total,                                                color: '#00E5FF' },
    { label: 'Sent',           value: offers.filter(o => o.status === 'SENT').length,       color: '#d1bcff' },
    { label: 'Accepted',       value: offers.filter(o => o.status === 'ACCEPTED').length,   color: '#4ade80' },
    { label: 'Accepted Value', value: totalValue > 0 ? `$${(totalValue / 1000).toFixed(0)}k` : '—', color: '#fcd34d' },
  ]

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline text-white">Job Offers</h2>
        <p className="text-slate-400 text-sm mt-1 font-label">All offers extended to candidates across the platform</p>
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
            placeholder="Search by candidate or job..."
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
          <option value="DRAFT">Draft</option>
          <option value="SENT">Sent</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="DECLINED">Declined</option>
          <option value="EXPIRED">Expired</option>
          <option value="WITHDRAWN">Withdrawn</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/5 overflow-x-auto" style={{ backgroundColor: '#1c2026' }}>
        <div className="grid grid-cols-6 px-6 py-3 border-b border-white/5 text-xs text-slate-400 font-label uppercase tracking-wider min-w-[800px]" style={{ backgroundColor: '#262a31' }}>
          <span className="col-span-2">Candidate / Job</span>
          <span>Salary</span>
          <span>Sent</span>
          <span>Status</span>
          <span>Actions</span>
        </div>
        <div className="divide-y divide-white/5">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
            : filtered.length === 0
              ? <p className="p-8 text-center text-sm text-slate-500">No offers found</p>
              : filtered.map((offer: any) => {
                  const candidateName = offer.candidateName ?? offer.candidate?.name ?? offer.candidate?.firstName ?? 'Unknown'
                  const jobTitle = offer.jobTitle ?? offer.job?.title ?? '—'
                  const company = offer.company ?? offer.job?.company?.name ?? '—'
                  const statusStyle = STATUS_STYLE[offer.status] ?? STATUS_STYLE.SENT
                  const salary = formatSalary(offer.salaryMin, offer.salaryMax ?? offer.salary)
                  const sentAt = offer.sentAt ?? offer.createdAt
                  return (
                    <div key={offer.id} className="grid grid-cols-6 px-6 py-4 items-center hover:bg-white/[0.02] transition-colors min-w-[800px]">
                      <div className="col-span-2">
                        <p className="text-sm font-semibold text-white">{candidateName}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{jobTitle} · {company}</p>
                      </div>
                      <div className="flex items-center gap-1 text-sm font-bold" style={{ color: '#4ade80' }}>
                        <DollarSign size={13} />
                        {salary}
                      </div>
                      <div className="text-xs text-slate-400">
                        {sentAt
                          ? new Date(sentAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                          : '—'
                        }
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full w-fit font-label"
                        style={{ backgroundColor: statusStyle.bg, color: statusStyle.text }}>
                        {offer.status ?? 'SENT'}
                      </span>
                      <div className="flex items-center gap-3">
                        <button className="text-xs font-label" style={{ color: '#00E5FF' }} onClick={() => setSelectedOffer(offer)}>View</button>
                        {(offer.status === 'SENT' || offer.status === 'DRAFT') && (
                          <button
                            className="text-xs font-label text-red-400"
                            onClick={() => {
                              if (confirm(`Withdraw offer for ${candidateName}?`)) {
                                withdrawMutation.mutate(offer.id)
                              }
                            }}
                          >
                            Withdraw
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
          <p className="text-xs text-slate-400 font-label">Showing {filtered.length} of {total} offers</p>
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
      {selectedOffer && <OfferDetailModal offer={selectedOffer} onClose={() => setSelectedOffer(null)} />}
    </div>
  )
}
