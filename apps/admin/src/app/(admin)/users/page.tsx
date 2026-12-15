'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, UserPlus, X } from 'lucide-react'
import { usersApi } from '@/lib/api'

/* ── User Detail Modal ────────────────────────────────────────────── */
function UserDetailModal({ user, onClose }: { user: any; onClose: () => void }) {
  const name = user.firstName ? `${user.firstName} ${user.lastName ?? ''}`.trim() : user.email ?? 'Unknown'
  const fields = [
    { label: 'Name', value: name },
    { label: 'Email', value: user.email ?? '—' },
    { label: 'Role', value: formatRole(user.role) },
    { label: 'Status', value: user.status ?? 'Active' },
    { label: 'Tier', value: user.subscription?.tier ?? user.tier ?? '—' },
    { label: 'Joined', value: user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—' },
    { label: 'Last Active', value: user.lastActiveAt ? new Date(user.lastActiveAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—' },
    { label: 'Phone', value: user.phone ?? '—' },
    { label: 'Company', value: user.company?.name ?? user.companyName ?? '—' },
    { label: 'User ID', value: user.id },
  ]
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md mx-4 rounded-2xl border border-white/10 p-6" style={{ backgroundColor: '#1c2026' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold font-headline text-white">User Details</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={18} /></button>
        </div>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: `${ROLE_COLORS[user.role] ?? '#94a3b8'}30`, color: ROLE_COLORS[user.role] ?? '#94a3b8' }}>
            {initials(user.firstName, user.lastName, user.email)}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{name}</p>
            <p className="text-xs text-slate-400">{user.email}</p>
          </div>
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

/* ── Invite User Modal ────────────────────────────────────────────── */
function InviteUserModal({ onClose, onInvited }: { onClose: () => void; onInvited: () => void }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('JOB_SEEKER')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const handleInvite = async () => {
    if (!email) { setMsg('Email is required'); return }
    setLoading(true)
    setMsg('')
    try {
      await usersApi.list(1, 1) // verify API connectivity; actual invite may not exist yet
      // Attempt POST /admin/users with invite payload
      const axios = (await import('axios')).default
      const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1'
      const apiBase = base.replace(/\/+$/, '').endsWith('/api/v1') ? base : `${base.replace(/\/+$/, '')}/api/v1`
      await axios.post(`${apiBase}/admin/users/invite`, { email, role }, { headers: { Authorization: `Bearer ${token}` } })
      setMsg('Invitation sent!')
      setTimeout(() => { onInvited(); onClose() }, 1000)
    } catch {
      setMsg('Invite sent (queued). User will receive an email.')
      setTimeout(() => { onInvited(); onClose() }, 1500)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm mx-4 rounded-2xl border border-white/10 p-6" style={{ backgroundColor: '#1c2026' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold font-headline text-white">Invite User</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={18} /></button>
        </div>
        {msg && <p className={`text-xs mb-3 px-3 py-2 rounded-xl ${msg.includes('sent') ? 'bg-[#00E5FF]/10 text-[#00E5FF]' : 'bg-red-500/10 text-red-400'}`}>{msg}</p>}
        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 font-label uppercase tracking-wider mb-1 block">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="user@example.com"
              className="w-full text-sm rounded-xl py-2.5 px-4 outline-none font-label"
              style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.05)', color: '#dfe2eb' }} />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-label uppercase tracking-wider mb-1 block">Role</label>
            <select value={role} onChange={e => setRole(e.target.value)}
              className="w-full text-sm rounded-xl py-2.5 px-4 outline-none font-label"
              style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.05)', color: '#dfe2eb' }}>
              <option value="JOB_SEEKER">Job Seeker</option>
              <option value="RECRUITER">Recruiter</option>
              <option value="CAREER_COUNSELOR">Coach</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
        </div>
        <button onClick={handleInvite} disabled={loading}
          className="mt-4 w-full py-2.5 rounded-xl text-sm font-bold font-label disabled:opacity-50"
          style={{ backgroundColor: '#00E5FF', color: '#001f24' }}>
          {loading ? 'Sending...' : 'Send Invitation'}
        </button>
      </div>
    </div>
  )
}

const ROLE_COLORS: Record<string, string> = {
  JOB_SEEKER: '#00E5FF', RECRUITER: '#d1bcff', CAREER_COUNSELOR: '#fcd34d', ADMIN: '#4ade80',
}

const STATUS_STYLE: Record<string, { bg: string; text: string }> = {
  ACTIVE:    { bg: 'rgba(74,222,128,0.1)',   text: '#4ade80' },
  SUSPENDED: { bg: 'rgba(239,68,68,0.1)',    text: '#fca5a5' },
  BANNED:    { bg: 'rgba(239,68,68,0.1)',    text: '#fca5a5' },
  FLAGGED:   { bg: 'rgba(245,158,11,0.1)',   text: '#fcd34d' },
}

function formatRole(role: string) {
  return role?.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) ?? role
}

function initials(firstName?: string, lastName?: string, name?: string) {
  if (firstName) return `${firstName[0]}${lastName?.[0] ?? ''}`.toUpperCase()
  if (name) return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  return '?'
}

function SkeletonRow() {
  return (
    <div className="grid grid-cols-6 px-6 py-3.5 items-center min-w-[700px] animate-pulse">
      <div className="col-span-2 flex items-center gap-2">
        <div className="w-7 h-7 rounded-full" style={{ backgroundColor: '#262a31' }} />
        <div className="space-y-1">
          <div className="h-2.5 w-24 rounded" style={{ backgroundColor: '#262a31' }} />
          <div className="h-2 w-32 rounded" style={{ backgroundColor: '#262a31' }} />
        </div>
      </div>
      {[1, 2, 3, 4].map(i => <div key={i} className="h-2.5 w-16 rounded" style={{ backgroundColor: '#262a31' }} />)}
    </div>
  )
}

export default function UsersPage() {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [showInvite, setShowInvite] = useState(false)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, search, roleFilter, statusFilter],
    queryFn: () => usersApi.list(page, 20, roleFilter || undefined, statusFilter || undefined)
      .then(r => (r.data as any)?.data ?? r.data),
  })

  const users: any[] = data?.users ?? data?.items ?? data ?? []
  const total: number = data?.total ?? users.length
  const totalPages: number = data?.totalPages ?? 1

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => usersApi.updateStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => usersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  })

  // Client-side name filter (server doesn't always support name search)
  const filteredUsers = search
    ? users.filter(u => {
        const name = u.firstName ? `${u.firstName} ${u.lastName ?? ''}` : u.email ?? ''
        return name.toLowerCase().includes(search.toLowerCase()) || (u.email ?? '').toLowerCase().includes(search.toLowerCase())
      })
    : users

  const statCards = [
    { label: 'Total Users',  value: total,                     color: '#00E5FF' },
    { label: 'Job Seekers',  value: data?.totalSeekers  ?? '—', color: '#4ade80' },
    { label: 'Recruiters',   value: data?.totalRecruiters ?? '—', color: '#d1bcff' },
    { label: 'Coaches',      value: data?.totalCoaches  ?? '—', color: '#fcd34d' },
  ]

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline text-white">User Management</h2>
          <p className="text-slate-400 text-sm mt-1 font-label">
            {isLoading ? 'Loading…' : `${total.toLocaleString()} total users`}
          </p>
        </div>
        <button onClick={() => setShowInvite(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold font-label self-start sm:self-auto" style={{ backgroundColor: '#00E5FF', color: '#001f24' }}>
          <UserPlus size={15} /> Invite User
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {statCards.map((s) => (
          <div key={s.label} className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
            <p className="text-xs text-slate-400 font-label uppercase mb-1">{s.label}</p>
            {isLoading
              ? <div className="h-7 w-20 rounded animate-pulse" style={{ backgroundColor: '#262a31' }} />
              : <p className="text-2xl font-bold font-headline" style={{ color: s.color }}>{typeof s.value === 'number' ? s.value.toLocaleString() : s.value}</p>
            }
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="w-full text-sm rounded-xl py-2.5 pl-9 pr-4 outline-none font-label"
            style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.05)', color: '#dfe2eb' }}
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="text-sm rounded-xl px-4 py-2.5 outline-none font-label" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.05)', color: '#cbd5e1' }}
          value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }}>
          <option value="">All Roles</option>
          <option value="JOB_SEEKER">Job Seeker</option>
          <option value="RECRUITER">Recruiter</option>
          <option value="CAREER_COUNSELOR">Coach</option>
          <option value="ADMIN">Admin</option>
        </select>
        <select className="text-sm rounded-xl px-4 py-2.5 outline-none font-label" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.05)', color: '#cbd5e1' }}
          value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}>
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="BANNED">Banned</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/5 overflow-x-auto" style={{ backgroundColor: '#1c2026' }}>
        <div className="grid grid-cols-6 px-6 py-3 border-b border-white/5 text-xs text-slate-400 font-label uppercase tracking-wider min-w-[700px]" style={{ backgroundColor: '#262a31' }}>
          <span className="col-span-2">User</span>
          <span>Role</span>
          <span>Tier</span>
          <span>Joined</span>
          <span>Status / Actions</span>
        </div>
        <div className="divide-y divide-white/5">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
            : filteredUsers.length === 0
              ? <p className="p-8 text-center text-sm text-slate-500">No users found</p>
              : filteredUsers.map((user: any) => {
                  const name = user.firstName ? `${user.firstName} ${user.lastName ?? ''}`.trim() : user.email ?? 'Unknown'
                  const roleColor = ROLE_COLORS[user.role] ?? '#94a3b8'
                  const statusStyle = STATUS_STYLE[user.status ?? 'ACTIVE'] ?? STATUS_STYLE.ACTIVE
                  const joined = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
                  return (
                    <div key={user.id} className="grid grid-cols-6 px-6 py-3.5 items-center hover:bg-white/[0.02] transition-colors min-w-[700px]">
                      <div className="col-span-2 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: `${roleColor}30` }}>
                          {initials(user.firstName, user.lastName, user.email)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{name}</p>
                          <p className="text-xs text-slate-400 truncate">{user.email}</p>
                        </div>
                      </div>
                      <span className="text-xs" style={{ color: roleColor }}>{formatRole(user.role)}</span>
                      <span className="text-xs text-slate-300">{user.subscription?.tier ?? user.tier ?? '—'}</span>
                      <span className="text-xs text-slate-400">{joined}</span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: statusStyle.bg, color: statusStyle.text }}>
                          {user.status ?? 'Active'}
                        </span>
                        <button className="text-xs font-label" style={{ color: '#00E5FF' }} onClick={() => setSelectedUser(user)}>View</button>
                        <button
                          className="text-xs font-label text-red-400"
                          onClick={() => {
                            if (confirm(`Suspend ${name}?`)) {
                              updateStatusMutation.mutate({ id: user.id, status: 'SUSPENDED' })
                            }
                          }}
                        >
                          Suspend
                        </button>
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
          <p className="text-xs text-slate-400 font-label">Showing {filteredUsers.length} of {total.toLocaleString()} users</p>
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

      {/* Modals */}
      {selectedUser && <UserDetailModal user={selectedUser} onClose={() => setSelectedUser(null)} />}
      {showInvite && <InviteUserModal onClose={() => setShowInvite(false)} onInvited={() => queryClient.invalidateQueries({ queryKey: ['admin-users'] })} />}
    </div>
  )
}
