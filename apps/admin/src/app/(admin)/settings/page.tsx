'use client'

import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCircle } from 'lucide-react'
import { settingsApi, auditApi } from '@/lib/api'

const DEFAULT_FLAGS = [
  { id: 'oracle-bias', label: 'Oracle Bias Auto-Correction', desc: 'Real-time bias correction', enabled: true },
  { id: 'video-beta', label: 'Video Interviews (Beta)', desc: 'AI-powered video screening', enabled: false },
  { id: 'referral', label: 'Referral Program', desc: 'User referral bonuses', enabled: true },
  { id: 'maintenance', label: 'Maintenance Mode', desc: '⚠ Will lock all users out', enabled: false, danger: true },
]

export default function SettingsPage() {
  const queryClient = useQueryClient()
  const [flags, setFlags] = useState<Record<string, boolean>>(
    Object.fromEntries(DEFAULT_FLAGS.map((f) => [f.id, f.enabled]))
  )
  const [pricing, setPricing] = useState({ starter: '49', professional: '149', enterprise: '499' })
  const [saveSuccess, setSaveSuccess] = useState(false)

  const { data: settingsData } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => settingsApi.getSettings().then(r => (r.data as any)?.data ?? r.data),
  })

  const { data: auditData, isLoading: auditLoading } = useQuery({
    queryKey: ['admin-audit-recent'],
    queryFn: () => auditApi.list(1, 5).then(r => {
      const raw = (r.data as any)?.data ?? r.data
      return Array.isArray(raw) ? raw : (raw?.logs ?? raw?.items ?? [])
    }),
  })

  // Sync settings from API
  // Backend returns flat shape: { emailVerificationEnabled, twoFactorEnabled, socialLoginEnabled, maxFileSize, allowedFileTypes }
  // Map it into the frontend's expected featureFlags/pricing structure when nested keys are absent.
  useEffect(() => {
    if (!settingsData) return
    if (settingsData.featureFlags) {
      setFlags(settingsData.featureFlags)
    } else if (settingsData.emailVerificationEnabled !== undefined) {
      // Backend flat shape — map into feature flags
      setFlags((prev) => ({
        ...prev,
        'oracle-bias': settingsData.emailVerificationEnabled ?? prev['oracle-bias'],
        'video-beta': settingsData.twoFactorEnabled ?? prev['video-beta'],
        'referral': settingsData.socialLoginEnabled ?? prev['referral'],
      }))
    }
    if (settingsData.pricing) setPricing(settingsData.pricing)
  }, [settingsData])

  const saveMutation = useMutation({
    mutationFn: () => settingsApi.updateSettings({ featureFlags: flags, pricing } as any),
    onSuccess: () => {
      setSaveSuccess(true)
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] })
      setTimeout(() => setSaveSuccess(false), 3000)
    },
  })

  const auditLog: any[] = auditData ?? []

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline text-white">Platform Configuration</h2>
        <p className="text-slate-400 text-sm mt-1 font-label">Feature flags, pricing, integrations, and admin settings</p>
      </div>

      {saveSuccess && (
        <div className="flex items-center gap-2 p-3 rounded-xl mb-4" style={{ backgroundColor: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)' }}>
          <CheckCircle size={14} className="text-green-400" />
          <span className="text-sm text-green-400">Settings saved successfully</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Feature Flags */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">Feature Flags</h3>
          <div className="space-y-3">
            {DEFAULT_FLAGS.map((flag) => (
              <div key={flag.id} className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: '#262a31' }}>
                <div>
                  <p className="text-sm text-white">{flag.label}</p>
                  <p className="text-xs" style={{ color: flag.danger ? '#f87171' : '#94a3b8' }}>{flag.desc}</p>
                </div>
                <button
                  onClick={() => setFlags((prev) => ({ ...prev, [flag.id]: !prev[flag.id] }))}
                  className="w-10 h-5 rounded-full relative flex-shrink-0 transition-colors"
                  style={{ backgroundColor: flags[flag.id] ? (flag.danger ? '#ef4444' : '#00E5FF') : '#31353c' }}
                >
                  <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all" style={{ [flags[flag.id] ? 'right' : 'left']: '2px' }} />
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="w-full mt-3 py-2 text-xs rounded-xl font-label text-slate-400 hover:text-white transition-colors disabled:opacity-60"
            style={{ backgroundColor: '#262a31' }}
          >
            {saveMutation.isPending ? 'Saving…' : 'Save Feature Flags →'}
          </button>
        </div>

        {/* Pricing Editor */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">Pricing Editor</h3>
          <div className="space-y-3">
            {([['Starter', 'starter'], ['Professional', 'professional'], ['Enterprise', 'enterprise']] as const).map(([label, key]) => (
              <div key={key} className="p-3 rounded-xl" style={{ backgroundColor: '#262a31' }}>
                <div className="flex justify-between mb-2">
                  <p className="text-sm font-semibold text-white">{label}</p>
                  <span className="text-xs text-green-400">Active</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">$</span>
                  <input
                    className="flex-1 text-sm rounded-lg px-3 py-1.5 outline-none font-label"
                    style={{ backgroundColor: '#31353c', border: '1px solid rgba(255,255,255,0.05)', color: '#dfe2eb' }}
                    value={pricing[key]}
                    onChange={(e) => setPricing((prev) => ({ ...prev, [key]: e.target.value }))}
                  />
                  <span className="text-xs text-slate-400">/month</span>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="w-full mt-3 py-2.5 rounded-xl text-sm font-bold font-label transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: '#00E5FF', color: '#001f24' }}
          >
            {saveMutation.isPending ? 'Saving…' : 'Save Pricing Changes'}
          </button>
        </div>

        {/* Integrations */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">Integrations &amp; Webhooks</h3>
          <div className="space-y-2">
            {[
              { name: 'Stripe Payments', status: 'Connected', color: '#4ade80' },
              { name: 'Resend Email', status: 'Connected', color: '#4ade80' },
              { name: 'LinkedIn OAuth', status: process.env.NEXT_PUBLIC_LINKEDIN_ENABLED === 'true' ? 'Connected' : 'Configure', color: '#fcd34d', action: process.env.NEXT_PUBLIC_LINKEDIN_ENABLED !== 'true' },
              { name: 'Workday HRIS', status: 'Configure', color: '#fcd34d', action: true },
            ].map((int) => (
              <div key={int.name} className="flex items-center justify-between p-2.5 rounded-xl" style={{ backgroundColor: '#262a31' }}>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: int.color }} />
                  <p className="text-xs text-white">{int.name}</p>
                </div>
                {int.action
                  ? <button className="text-xs font-label" style={{ color: '#00E5FF' }}>Configure</button>
                  : <span className="text-xs" style={{ color: int.color }}>{int.status}</span>
                }
              </div>
            ))}
          </div>
        </div>

        {/* Audit Log */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold font-headline text-white mb-4">Recent Audit Log</h3>
          {auditLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <div key={i} className="h-8 rounded-lg animate-pulse" style={{ backgroundColor: '#262a31' }} />)}
            </div>
          ) : auditLog.length === 0 ? (
            <p className="text-xs text-slate-500">No audit log entries yet</p>
          ) : (
            <div className="space-y-2">
              {auditLog.map((entry: any, i: number) => (
                <div key={entry.id ?? i} className="flex items-start gap-2 p-2 rounded-lg" style={{ backgroundColor: '#262a31' }}>
                  <span className="w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0 bg-[#00E5FF]" />
                  <p className="text-xs text-slate-400">
                    <span className="text-white">{entry.adminName ?? entry.admin?.name ?? 'System'}</span>{' '}
                    {entry.action ?? entry.description ?? '—'} ·{' '}
                    <span className="text-slate-500">
                      {entry.createdAt ? new Date(entry.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' } as any) : ''}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
          <button className="w-full mt-3 py-2 text-xs rounded-xl font-label text-slate-400 hover:text-white transition-colors" style={{ backgroundColor: '#262a31' }}
            onClick={() => window.location.href = '/audit'}>
            View Full Audit Log →
          </button>
        </div>
      </div>
    </div>
  )
}
