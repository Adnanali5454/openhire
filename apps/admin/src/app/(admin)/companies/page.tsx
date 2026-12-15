'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { companiesApi, counselorsApi } from '@/lib/api'

/* ── Counselor Detail Modal ───────────────────────────────────────── */
function CounselorDetailModal({ counselor, onClose }: { counselor: any; onClose: () => void }) {
  const name = counselor.name ?? counselor.user?.name ?? (counselor.firstName ? `${counselor.firstName} ${counselor.lastName ?? ''}`.trim() : 'Counselor')
  const fields = [
    { label: 'Name', value: name },
    { label: 'Email', value: counselor.email ?? counselor.user?.email ?? '—' },
    { label: 'Specialty', value: counselor.specialty ?? counselor.expertise ?? counselor.title ?? '—' },
    { label: 'Sessions', value: counselor.sessionCount ?? counselor.sessions ?? '—' },
    { label: 'Rating', value: counselor.rating ? `${counselor.rating} / 5` : '—' },
    { label: 'Status', value: counselor.status ?? 'APPROVED' },
    { label: 'Bio', value: counselor.bio ?? counselor.description ?? '—' },
    { label: 'Hourly Rate', value: counselor.hourlyRate ? `$${counselor.hourlyRate}` : '—' },
    { label: 'Availability', value: counselor.availability ?? '—' },
    { label: 'Joined', value: counselor.createdAt ? new Date(counselor.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—' },
    { label: 'ID', value: counselor.id },
  ]
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md mx-4 rounded-2xl border border-white/10 p-6 max-h-[80vh] overflow-y-auto" style={{ backgroundColor: '#1c2026' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold font-headline text-white">Counselor Profile</h3>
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

function SkeletonRow({ cols = 5 }: { cols?: number }) {
  return (
    <div className={`grid px-5 py-3.5 items-center min-w-[600px] animate-pulse`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className="h-3 w-20 rounded" style={{ backgroundColor: '#262a31' }} />
      ))}
    </div>
  )
}

export default function CompaniesPage() {
  const [selectedCounselor, setSelectedCounselor] = useState<any>(null)
  const queryClient = useQueryClient()

  const { data: companiesData, isLoading: companiesLoading } = useQuery({
    queryKey: ['admin-companies'],
    queryFn: () => companiesApi.list(1, 20).then(r => {
      const raw = (r.data as any)?.data ?? r.data
      return Array.isArray(raw) ? raw : (raw?.companies ?? raw?.items ?? [])
    }),
  })

  const { data: counselorsData, isLoading: counselorsLoading } = useQuery({
    queryKey: ['admin-counselors-approved'],
    queryFn: () => counselorsApi.listApplications(1, 10, 'APPROVED').then(r => {
      const raw = (r.data as any)?.data ?? r.data
      return Array.isArray(raw) ? raw : (raw?.applications ?? raw?.items ?? [])
    }),
  })

  const verifyMutation = useMutation({
    mutationFn: ({ id, verified }: { id: string; verified: boolean }) =>
      verified ? companiesApi.unverify(id) : companiesApi.verify(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-companies'] }),
  })

  const companies: any[] = companiesData ?? []
  const counselors: any[] = counselorsData ?? []

  const stats = [
    { label: 'SkillUp Partners',  value: companies.length || '—', sub: `${companies.filter((c: any) => !c.isVerified).length} pending review`, color: '#00E5FF' },
    { label: 'Enterprise Clients', value: companies.filter((c: any) => c.type === 'ENTERPRISE' || c.plan === 'enterprise').length || companies.length || '—', sub: 'Active on platform', color: '#4ade80' },
    { label: 'Active Mentors',     value: counselors.length || '—', sub: 'Approved counselors', color: '#d1bcff' },
  ]

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline text-white">Marketplace Health</h2>
        <p className="text-slate-400 text-sm mt-1 font-label">SkillUp partners, enterprise clients, and mentor vetting</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
            <p className="text-xs text-slate-400 font-label mb-2">{s.label}</p>
            {companiesLoading
              ? <div className="h-7 w-16 rounded animate-pulse mb-1" style={{ backgroundColor: '#262a31' }} />
              : <p className="text-2xl font-bold font-headline" style={{ color: s.color }}>{s.value}</p>
            }
            <p className="text-xs text-slate-500 mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Companies Table */}
      <div className="rounded-2xl border border-white/5 overflow-x-auto mb-5" style={{ backgroundColor: '#1c2026' }}>
        <div className="flex justify-between items-center p-5 border-b border-white/5" style={{ backgroundColor: '#262a31' }}>
          <h3 className="font-semibold font-headline text-white">SkillUp Partners</h3>
          <span className="text-xs text-slate-400 font-label">{companies.length} companies</span>
        </div>
        {companiesLoading ? (
          <div className="divide-y divide-white/5">
            {[1, 2, 3].map(i => <SkeletonRow key={i} />)}
          </div>
        ) : companies.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No companies found</p>
        ) : (
          <div className="divide-y divide-white/5">
            {companies.map((c: any) => {
              const name = c.name ?? 'Unknown'
              const isVerified = !!c.isVerified
              const initials = name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()
              return (
                <div key={c.id} className="grid grid-cols-5 px-5 py-3.5 items-center hover:bg-white/[0.02] transition-colors min-w-[600px]">
                  <div className="flex items-center gap-2">
                    {c.logo
                      ? <img src={c.logo} alt={name} className="w-7 h-7 rounded object-contain" />
                      : <div className="w-7 h-7 rounded flex items-center justify-center text-xs font-bold" style={{ backgroundColor: '#262a31', color: '#94a3b8' }}>{initials}</div>
                    }
                    <div>
                      <p className="text-sm font-semibold font-headline text-white">{name}</p>
                      <p className="text-xs text-slate-400">{c.industry ?? c.type ?? 'Company'}</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-300">{c.website ?? c.domain ?? '—'}</span>
                  <span className="text-xs text-slate-300">{c.size ?? c.employeeCount ?? '—'}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full w-fit"
                    style={isVerified
                      ? { backgroundColor: 'rgba(74,222,128,0.1)', color: '#4ade80' }
                      : { backgroundColor: 'rgba(245,158,11,0.1)', color: '#fcd34d' }}>
                    {isVerified ? 'Verified' : 'Pending'}
                  </span>
                  <div className="flex gap-2">
                    <button
                      className="text-xs font-label"
                      style={{ color: isVerified ? '#00E5FF' : '#fcd34d' }}
                      onClick={() => verifyMutation.mutate({ id: c.id, verified: isVerified })}
                    >
                      {isVerified ? 'Unverify' : 'Verify'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Counselors / Mentors */}
      <div className="rounded-2xl border border-white/5 overflow-x-auto" style={{ backgroundColor: '#1c2026' }}>
        <div className="flex justify-between items-center p-5 border-b border-white/5" style={{ backgroundColor: '#262a31' }}>
          <h3 className="font-semibold font-headline text-white">Active Counselors</h3>
          <span className="text-xs text-slate-400 font-label">{counselors.length} approved</span>
        </div>
        {counselorsLoading ? (
          <div className="divide-y divide-white/5">
            {[1, 2, 3].map(i => <SkeletonRow key={i} />)}
          </div>
        ) : counselors.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No approved counselors yet</p>
        ) : (
          <div className="divide-y divide-white/5">
            {counselors.map((c: any, i: number) => {
              const name = c.name ?? c.user?.name ?? (c.firstName ? `${c.firstName} ${c.lastName ?? ''}`.trim() : 'Counselor')
              const specialty = c.specialty ?? c.expertise ?? c.title ?? '—'
              const initials = name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()
              const COLORS = ['#d1bcff', '#00E5FF', '#6ee7b7', '#fcd34d']
              const color = COLORS[i % COLORS.length]
              return (
                <div key={c.id} className="grid grid-cols-5 px-5 py-3.5 items-center hover:bg-white/[0.02] transition-colors min-w-[600px]">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: `${color}20`, color }}>{initials}</div>
                    <div>
                      <p className="text-xs font-semibold text-white">{name}</p>
                      <p className="text-xs text-slate-400">{c.email ?? '—'}</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-300">{specialty}</span>
                  <span className="text-xs text-slate-300">{c.sessionCount ?? c.sessions ?? '—'} sessions</span>
                  <span className="text-xs text-yellow-400">{c.rating ? `★ ${c.rating}` : '—'}</span>
                  <div className="flex gap-2">
                    <button className="text-xs font-label" style={{ color: '#00E5FF' }} onClick={() => setSelectedCounselor(c)}>View</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {selectedCounselor && <CounselorDetailModal counselor={selectedCounselor} onClose={() => setSelectedCounselor(null)} />}
    </div>
  )
}
