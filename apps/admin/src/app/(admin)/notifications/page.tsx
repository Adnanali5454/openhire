'use client'

import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Bell, Send, CheckCircle, Users, Briefcase, GraduationCap, Globe } from 'lucide-react'
import { notificationsAdminApi } from '@/lib/api'

const NOTIFICATION_TYPES = [
  { value: 'INFO',    label: 'Info',    color: '#00E5FF', bg: 'rgba(0,229,255,0.1)' },
  { value: 'SUCCESS', label: 'Success', color: '#4ade80', bg: 'rgba(74,222,128,0.1)' },
  { value: 'WARNING', label: 'Warning', color: '#fcd34d', bg: 'rgba(245,158,11,0.1)' },
  { value: 'ERROR',   label: 'Critical', color: '#fca5a5', bg: 'rgba(239,68,68,0.1)' },
]

const TARGET_ROLES = [
  { value: '',                icon: Globe,          label: 'All Users' },
  { value: 'JOB_SEEKER',     icon: Users,          label: 'Job Seekers Only' },
  { value: 'RECRUITER',      icon: Briefcase,      label: 'Recruiters Only' },
  { value: 'CAREER_COUNSELOR', icon: GraduationCap, label: 'Counselors Only' },
]

const TEMPLATES = [
  { label: 'Platform Maintenance', title: 'Scheduled Maintenance', message: 'OpenHire will undergo scheduled maintenance on [DATE] from [TIME] to [TIME]. Some features may be temporarily unavailable.' },
  { label: 'New Feature', title: '🚀 New Feature Available', message: 'We\'ve launched a new feature to help you [BENEFIT]. Check it out in your dashboard today!' },
  { label: 'Security Alert', title: 'Security Notice', message: 'We\'ve updated our security protocols. Please review your account settings and ensure your password is up to date.' },
  { label: 'Policy Update', title: 'Terms of Service Update', message: 'We\'ve updated our Terms of Service. The new terms take effect on [DATE]. Please review the changes.' },
]

export default function NotificationsPage() {
  const [form, setForm] = useState({ title: '', message: '', type: 'INFO', targetRole: '' })
  const [sent, setSent] = useState(false)

  const broadcastMutation = useMutation({
    mutationFn: () => notificationsAdminApi.broadcast({ title: form.title, message: form.message, type: form.type, targetRole: form.targetRole || undefined }),
    onSuccess: () => {
      setSent(true)
      setForm({ title: '', message: '', type: 'INFO', targetRole: '' })
      setTimeout(() => setSent(false), 4000)
    },
  })

  const applyTemplate = (template: typeof TEMPLATES[0]) => {
    setForm(f => ({ ...f, title: template.title, message: template.message }))
  }

  const charCount = form.message.length
  const selectedType = NOTIFICATION_TYPES.find(t => t.value === form.type) ?? NOTIFICATION_TYPES[0]

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline text-white">Notifications</h2>
        <p className="text-slate-400 text-sm mt-1 font-label">Broadcast system notifications to users across the platform</p>
      </div>

      {sent && (
        <div className="flex items-center gap-2 p-3 rounded-xl mb-5" style={{ backgroundColor: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)' }}>
          <CheckCircle size={14} className="text-green-400" />
          <span className="text-sm text-green-400 font-label">Notification broadcast sent successfully</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Compose Form */}
        <div className="lg:col-span-2 rounded-2xl p-6 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <div className="flex items-center gap-2 mb-5">
            <Bell size={16} style={{ color: '#00E5FF' }} />
            <h3 className="font-semibold font-headline text-white">Compose Broadcast</h3>
          </div>

          {/* Target Audience */}
          <div className="mb-4">
            <label className="block text-xs text-slate-400 font-label uppercase mb-2">Target Audience</label>
            <div className="grid grid-cols-2 gap-2">
              {TARGET_ROLES.map((role) => {
                const Icon = role.icon
                const active = form.targetRole === role.value
                return (
                  <button
                    key={role.value}
                    onClick={() => setForm(f => ({ ...f, targetRole: role.value }))}
                    className="flex items-center gap-2 p-3 rounded-xl text-sm font-label transition-all text-left"
                    style={active
                      ? { backgroundColor: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.3)', color: '#00E5FF' }
                      : { backgroundColor: '#262a31', border: '1px solid transparent', color: '#94a3b8' }
                    }
                  >
                    <Icon size={14} />
                    {role.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Type */}
          <div className="mb-4">
            <label className="block text-xs text-slate-400 font-label uppercase mb-2">Notification Type</label>
            <div className="flex gap-2 flex-wrap">
              {NOTIFICATION_TYPES.map(t => (
                <button
                  key={t.value}
                  onClick={() => setForm(f => ({ ...f, type: t.value }))}
                  className="px-3 py-1.5 rounded-lg text-xs font-label transition-all"
                  style={form.type === t.value
                    ? { backgroundColor: t.bg, color: t.color, border: `1px solid ${t.color}40` }
                    : { backgroundColor: '#262a31', color: '#94a3b8', border: '1px solid transparent' }
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div className="mb-4">
            <label className="block text-xs text-slate-400 font-label uppercase mb-2">Title</label>
            <input
              className="w-full text-sm rounded-xl px-4 py-3 outline-none font-label"
              style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.05)', color: '#dfe2eb' }}
              placeholder="Notification title..."
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              maxLength={100}
            />
          </div>

          {/* Message */}
          <div className="mb-5">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs text-slate-400 font-label uppercase">Message</label>
              <span className="text-xs text-slate-500">{charCount}/500</span>
            </div>
            <textarea
              className="w-full text-sm rounded-xl px-4 py-3 outline-none font-label resize-none"
              style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.05)', color: '#dfe2eb' }}
              placeholder="Write your notification message here..."
              rows={5}
              value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              maxLength={500}
            />
          </div>

          {/* Preview */}
          {(form.title || form.message) && (
            <div className="mb-5 p-4 rounded-xl border" style={{ backgroundColor: selectedType.bg ? `${selectedType.bg}` : 'rgba(0,229,255,0.05)', borderColor: `${selectedType.color}30` }}>
              <p className="text-xs text-slate-400 font-label mb-2 uppercase">Preview</p>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: selectedType.bg, border: `1px solid ${selectedType.color}40` }}>
                  <Bell size={14} style={{ color: selectedType.color }} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{form.title || 'Notification Title'}</p>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{form.message || 'Your message will appear here.'}</p>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => broadcastMutation.mutate()}
            disabled={!form.title || !form.message || broadcastMutation.isPending}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold font-label transition-opacity hover:opacity-90 disabled:opacity-40"
            style={{ backgroundColor: '#00E5FF', color: '#001f24' }}
          >
            <Send size={14} />
            {broadcastMutation.isPending ? 'Sending…' : 'Send Broadcast'}
          </button>
        </div>

        {/* Sidebar: Templates + Stats */}
        <div className="space-y-5">
          {/* Templates */}
          <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
            <h3 className="font-semibold font-headline text-white mb-3 text-sm">Quick Templates</h3>
            <div className="space-y-2">
              {TEMPLATES.map(t => (
                <button
                  key={t.label}
                  onClick={() => applyTemplate(t)}
                  className="w-full text-left p-3 rounded-xl text-xs font-label transition-colors hover:bg-white/5"
                  style={{ backgroundColor: '#262a31', color: '#94a3b8' }}
                >
                  <p className="text-white font-semibold mb-0.5">{t.label}</p>
                  <p className="truncate">{t.title}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Reach estimates */}
          <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
            <h3 className="font-semibold font-headline text-white mb-3 text-sm">Estimated Reach</h3>
            <div className="space-y-3">
              {[
                { label: 'All Users', icon: Globe, note: '100% of platform' },
                { label: 'Job Seekers', icon: Users, note: 'Largest segment' },
                { label: 'Recruiters', icon: Briefcase, note: 'Premium accounts' },
                { label: 'Counselors', icon: GraduationCap, note: 'Verified only' },
              ].map(r => {
                const Icon = r.icon
                const active = (form.targetRole === '' && r.label === 'All Users') ||
                               (form.targetRole === 'JOB_SEEKER' && r.label === 'Job Seekers') ||
                               (form.targetRole === 'RECRUITER' && r.label === 'Recruiters') ||
                               (form.targetRole === 'CAREER_COUNSELOR' && r.label === 'Counselors')
                return (
                  <div key={r.label} className="flex items-center gap-2 p-2.5 rounded-lg" style={{ backgroundColor: active ? 'rgba(0,229,255,0.08)' : 'transparent' }}>
                    <Icon size={13} style={{ color: active ? '#00E5FF' : '#64748b' }} />
                    <div>
                      <p className="text-xs font-semibold" style={{ color: active ? '#00E5FF' : '#94a3b8' }}>{r.label}</p>
                      <p className="text-xs text-slate-500">{r.note}</p>
                    </div>
                    {active && <span className="ml-auto text-xs font-bold" style={{ color: '#00E5FF' }}>✓</span>}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Tips */}
          <div className="rounded-2xl p-4 border" style={{ backgroundColor: 'rgba(245,158,11,0.05)', borderColor: 'rgba(245,158,11,0.2)' }}>
            <p className="text-xs font-semibold text-yellow-400 mb-2">⚠ Best Practices</p>
            <ul className="text-xs text-slate-400 space-y-1 list-disc pl-3">
              <li>Keep titles under 60 characters</li>
              <li>Be specific and actionable</li>
              <li>Send during business hours (9am–6pm)</li>
              <li>Test with a small segment first</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
