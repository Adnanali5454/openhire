'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, subscriptionApi, notificationsApi } from '@/lib/api';
import { toast } from 'sonner';
import { Loader2, UserPlus, X, Calendar, Linkedin, Unplug, Plug } from 'lucide-react';

const TABS = ['Account', 'Team Members', 'Notifications', 'Integrations', 'Billing', 'OpenHire AI', 'Security'];

function BillingTab() {
  const { data: sub, isLoading } = useQuery({
    queryKey: ['subscription', 'current'],
    queryFn: () => subscriptionApi.getCurrent().then((r: any) => r.data?.data ?? r.data),
    staleTime: 60_000,
  });
  const [portalLoading, setPortalLoading] = useState(false);

  const openPortal = async () => {
    setPortalLoading(true);
    try {
      const res: any = await subscriptionApi.createPortal();
      const url = res.data?.data?.url ?? res.data?.url;
      if (url) window.open(url, '_blank');
      else toast.error('Could not open billing portal.');
    } catch {
      toast.error('Billing portal is not available yet.');
    } finally {
      setPortalLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl p-8 border border-white/5 flex items-center justify-center" style={{ backgroundColor: 'var(--surface-container)' }}>
        <Loader2 size={20} className="animate-spin text-slate-400" />
      </div>
    );
  }

  const plan = sub?.plan ?? sub?.subscription?.plan;
  const status = sub?.status ?? sub?.subscription?.status ?? 'inactive';
  const renewsAt = sub?.currentPeriodEnd ?? sub?.subscription?.currentPeriodEnd;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
        <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Current Plan</h3>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <p className="text-xs text-slate-400 mb-1">Plan</p>
            <p className="text-sm font-semibold" style={{ color: 'var(--on-surface)' }}>{plan?.name ?? 'Free'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Status</p>
            <span className={`text-xs px-2 py-1 rounded-full ${status === 'active' ? 'text-green-400 bg-green-400/10' : 'text-yellow-400 bg-yellow-400/10'}`}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Renews</p>
            <p className="text-sm" style={{ color: 'var(--on-surface)' }}>{renewsAt ? new Date(renewsAt).toLocaleDateString() : '—'}</p>
          </div>
        </div>
        <button
          onClick={openPortal}
          disabled={portalLoading}
          className="px-4 py-2 text-sm rounded-xl font-bold bg-[#00E5FF] text-[#001f24] hover:opacity-90 disabled:opacity-40"
        >
          {portalLoading ? <Loader2 size={14} className="animate-spin mx-auto" /> : 'Manage Billing'}
        </button>
      </div>
    </div>
  );
}

/* ── Team Members Tab ──────────────────────────────────────────────── */
function TeamMembersTab() {
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');
  const [inviting, setInviting] = useState(false);

  const { data: companyData } = useQuery({
    queryKey: ['my-company'],
    queryFn: () => api.get('/companies/mine').then((r: any) => r.data?.data ?? r.data),
    staleTime: 60_000,
  });

  const companyId = companyData?.id;

  const { data: membersData, isLoading, refetch } = useQuery({
    queryKey: ['company-members', companyId],
    queryFn: () => api.get(`/companies/${companyId}/members`).then((r: any) => {
      const raw = r.data?.data ?? r.data;
      return Array.isArray(raw) ? raw : (raw?.members ?? raw?.items ?? []);
    }),
    enabled: !!companyId,
    staleTime: 30_000,
  });

  const members: any[] = membersData ?? [];

  const handleInvite = async () => {
    if (!inviteEmail || !companyId) return;
    setInviting(true);
    try {
      await api.post(`/companies/${companyId}/invite`, { email: inviteEmail, role: inviteRole });
      toast.success('Invitation sent!');
      setShowInvite(false);
      setInviteEmail('');
      refetch();
    } catch {
      toast.error('Could not send invitation. Please try again.');
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Team Members</h3>
          <button onClick={() => setShowInvite(!showInvite)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#00E5FF] text-[#001f24]">
            <UserPlus size={13} /> Invite
          </button>
        </div>

        {showInvite && (
          <div className="mb-4 p-4 rounded-xl border border-white/10" style={{ backgroundColor: 'var(--surface-container-high)' }}>
            <div className="flex gap-3 items-end flex-wrap">
              <div className="flex-1 min-w-48">
                <label className="text-xs text-slate-400 font-label uppercase tracking-wider mb-1 block">Email</label>
                <input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="colleague@company.com"
                  className="w-full border border-white/5 rounded-xl px-4 py-2 text-sm outline-none font-label focus:border-[#00E5FF]/40"
                  style={{ backgroundColor: 'var(--surface-container)', color: 'var(--on-surface)' }} />
              </div>
              <div>
                <label className="text-xs text-slate-400 font-label uppercase tracking-wider mb-1 block">Role</label>
                <select value={inviteRole} onChange={e => setInviteRole(e.target.value)}
                  className="border border-white/5 rounded-xl px-3 py-2 text-sm outline-none font-label"
                  style={{ backgroundColor: 'var(--surface-container)', color: 'var(--on-surface)' }}>
                  <option value="MEMBER">Member</option>
                  <option value="ADMIN">Admin</option>
                  <option value="VIEWER">Viewer</option>
                </select>
              </div>
              <button onClick={handleInvite} disabled={inviting || !inviteEmail}
                className="px-4 py-2 rounded-xl text-sm font-bold bg-[#00E5FF] text-[#001f24] disabled:opacity-40">
                {inviting ? 'Sending...' : 'Send'}
              </button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-6"><Loader2 size={20} className="animate-spin text-slate-400" /></div>
        ) : !companyId ? (
          <p className="text-slate-400 text-sm">No company profile found. Create or join a company to manage team members.</p>
        ) : members.length === 0 ? (
          <p className="text-slate-400 text-sm">No team members yet. Invite your first colleague above.</p>
        ) : (
          <div className="divide-y divide-white/5">
            {members.map((m: any) => {
              const name = m.user?.firstName ? `${m.user.firstName} ${m.user.lastName ?? ''}`.trim() : (m.name ?? m.email ?? 'Member');
              const role = m.role ?? 'MEMBER';
              return (
                <div key={m.id ?? m.userId} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
                      {name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--on-surface)' }}>{name}</p>
                      <p className="text-xs text-slate-400">{m.user?.email ?? m.email ?? '—'}</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>{role}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Integrations Tab ─────────────────────────────────────────────── */
function IntegrationsTab() {
  const [integrations, setIntegrations] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try { return JSON.parse(localStorage.getItem('openhire_integrations') || '{}'); } catch { return {}; }
  });

  const saveIntegrations = (updated: Record<string, boolean>) => {
    setIntegrations(updated);
    localStorage.setItem('openhire_integrations', JSON.stringify(updated));
  };

  const handleConnect = async (key: string) => {
    if (key === 'google_calendar') {
      try {
        const res: any = await api.get('/auth/google/url');
        const url = res.data?.data?.url ?? res.data?.url;
        if (url) { window.open(url, '_blank'); saveIntegrations({ ...integrations, [key]: true }); return; }
      } catch { /* fall through */ }
    }
    if (key === 'linkedin') {
      try {
        const res: any = await api.get('/auth/linkedin/url');
        const url = res.data?.data?.url ?? res.data?.url;
        if (url) { window.open(url, '_blank'); saveIntegrations({ ...integrations, [key]: true }); return; }
      } catch { /* fall through */ }
    }
    // Generic toggle
    saveIntegrations({ ...integrations, [key]: true });
    toast.success(`${key.replace(/_/g, ' ')} connected (demo).`);
  };

  const handleDisconnect = (key: string) => {
    saveIntegrations({ ...integrations, [key]: false });
    toast.success(`${key.replace(/_/g, ' ')} disconnected.`);
  };

  const items = [
    { key: 'google_calendar', name: 'Google Calendar', desc: 'Sync interview schedules and availability', icon: Calendar, color: '#4ade80' },
    { key: 'linkedin', name: 'LinkedIn', desc: 'Import candidate profiles and share job posts', icon: Linkedin, color: '#00E5FF' },
    { key: 'slack', name: 'Slack', desc: 'Get hiring updates in your Slack workspace', icon: Unplug, color: '#d1bcff' },
    { key: 'greenhouse', name: 'Greenhouse ATS', desc: 'Sync candidates and job openings', icon: Plug, color: '#fcd34d' },
  ];

  return (
    <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
      <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Integrations</h3>
      <div className="space-y-3">
        {items.map(item => {
          const connected = !!integrations[item.key];
          const Icon = item.icon;
          return (
            <div key={item.key} className="flex items-center justify-between p-4 rounded-xl border border-white/5" style={{ backgroundColor: 'var(--surface-container-high)' }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${item.color}15` }}>
                  <Icon size={18} style={{ color: item.color }} />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--on-surface)' }}>{item.name}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
              </div>
              {connected ? (
                <button onClick={() => handleDisconnect(item.key)} className="px-3 py-1.5 rounded-xl text-xs font-label border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors">
                  Disconnect
                </button>
              ) : (
                <button onClick={() => handleConnect(item.key)} className="px-3 py-1.5 rounded-xl text-xs font-bold font-label bg-[#00E5FF] text-[#001f24] hover:opacity-90 transition-opacity">
                  Connect
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── AI Settings Tab ──────────────────────────────────────────────── */
function AISettingsTab() {
  const storageKey = 'openhire_ai_settings';

  const defaults = {
    autoRankCandidates: true,
    matchThreshold: 70,
    autoSummarizeResumes: true,
    aiSourcingSuggestions: false,
    deduplicateCandidates: true,
    biasReduction: true,
  };

  const [settings, setSettings] = useState(() => {
    if (typeof window === 'undefined') return defaults;
    try {
      const stored = localStorage.getItem(storageKey);
      return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
    } catch { return defaults; }
  });
  const [saved, setSaved] = useState(false);

  const update = (key: string, value: any) => {
    setSettings((prev: any) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem(storageKey, JSON.stringify(settings));
    setSaved(true);
    toast.success('AI preferences saved.');
    setTimeout(() => setSaved(false), 3000);
  };

  const toggles = [
    { key: 'autoRankCandidates', label: 'Auto-rank candidates', desc: 'Automatically score and rank applicants using AI matching' },
    { key: 'autoSummarizeResumes', label: 'Auto-summarize resumes', desc: 'Generate concise candidate summaries from uploaded resumes' },
    { key: 'aiSourcingSuggestions', label: 'AI sourcing suggestions', desc: 'Receive proactive candidate recommendations for open roles' },
    { key: 'deduplicateCandidates', label: 'Deduplicate candidates', desc: 'Detect and merge duplicate candidate profiles automatically' },
    { key: 'biasReduction', label: 'Bias reduction mode', desc: 'Anonymize demographic signals during initial screening' },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
        <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>OpenHire AI</h3>

        {/* Match threshold slider */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--on-surface)' }}>Match threshold</p>
              <p className="text-xs text-slate-400">Minimum AI match score to surface a candidate</p>
            </div>
            <span className="text-sm font-bold" style={{ color: '#00E5FF' }}>{settings.matchThreshold}%</span>
          </div>
          <input type="range" min={30} max={95} step={5} value={settings.matchThreshold}
            onChange={e => update('matchThreshold', Number(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
            style={{ accentColor: '#00E5FF', backgroundColor: 'var(--surface-container-highest)' }} />
          <div className="flex justify-between text-xs text-slate-500 mt-1"><span>30%</span><span>95%</span></div>
        </div>

        {/* Toggles */}
        <div className="space-y-4">
          {toggles.map(t => (
            <div key={t.key} className="flex items-center justify-between">
              <div className="pr-4">
                <p className="text-sm" style={{ color: 'var(--on-surface)' }}>{t.label}</p>
                <p className="text-xs text-slate-400">{t.desc}</p>
              </div>
              <button
                onClick={() => update(t.key, !(settings as any)[t.key])}
                className="w-10 h-5 rounded-full relative transition-colors focus:outline-none shrink-0"
                style={{ backgroundColor: (settings as any)[t.key] ? 'var(--primary)' : 'var(--surface-container-highest)' }}
                aria-label={`Toggle ${t.label}`}
              >
                <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform"
                  style={{ transform: (settings as any)[t.key] ? 'translateX(20px)' : 'translateX(2px)' }} />
              </button>
            </div>
          ))}
        </div>

        <button onClick={handleSave}
          className="mt-5 px-6 py-2.5 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90">
          {saved ? 'Saved!' : 'Save AI Preferences'}
        </button>
      </div>
    </div>
  );
}

export default function RecruiterSettingsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const firstName = (user as any)?.firstName ?? (user as any)?.profile?.firstName ?? '';
  const lastName = (user as any)?.lastName ?? (user as any)?.profile?.lastName ?? '';
  const fullName = `${firstName} ${lastName}`.trim() || 'Recruiter';
  const email = (user as any)?.email ?? '';
  const company = (user as any)?.company ?? (user as any)?.profile?.company ?? 'OpenHire Corp';
  const title = (user as any)?.title ?? (user as any)?.profile?.title ?? 'Recruiter';

  const [activeTab, setActiveTab] = useState('Account');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  // Account form state
  const [formData, setFormData] = useState({
    fullName,
    email,
    company,
    title,
  });

  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [passwordSaving, setPasswordSaving] = useState(false);

  // Notification toggles state
  const [notifToggles, setNotifToggles] = useState({
    'New candidate applications': true,
    'Interview reminders': true,
    'OpenHire AI priority matches': true,
    'Offer status updates': true,
    'Weekly hiring summary': false,
  });

  const handleFieldChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleToggle = (label: string) => {
    setNotifToggles((prev) => ({ ...prev, [label]: !prev[label as keyof typeof prev] }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMsg('');
    try {
      // Save account profile via API
      await api.put('/profile', {
        firstName: formData.fullName.split(' ')[0] ?? formData.fullName,
        lastName: formData.fullName.split(' ').slice(1).join(' ') || '',
        email: formData.email,
        company: formData.company,
        title: formData.title,
      });
      queryClient.invalidateQueries({ queryKey: ['me'] });
      setSaveMsg('Changes saved successfully.');
    } catch (err) {
      setSaveMsg('Failed to save. Please try again.');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(''), 3000);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      setSaveMsg('Please fill in both password fields.');
      setTimeout(() => setSaveMsg(''), 3000);
      return;
    }
    setPasswordSaving(true);
    setSaveMsg('');
    try {
      await api.post('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setSaveMsg('Password updated successfully.');
      setPasswordData({ currentPassword: '', newPassword: '' });
    } catch (err: any) {
      setSaveMsg(err.response?.data?.error?.message || err.response?.data?.message || 'Failed to update password.');
    } finally {
      setPasswordSaving(false);
      setTimeout(() => setSaveMsg(''), 3000);
    }
  };

  const handleSaveNotifications = async () => {
    setSaving(true);
    setSaveMsg('');
    try {
      await notificationsApi.updatePreferences(notifToggles);
      setSaveMsg('Notification preferences saved.');
    } catch {
      setSaveMsg('Failed to save notification preferences.');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(''), 3000);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Settings</h2>
        <p className="text-slate-400 text-sm mt-1">Manage your account, team, and platform preferences</p>
      </div>

      {saveMsg && (
        <div
          className={`mb-4 px-4 py-2.5 rounded-xl text-sm font-label ${
            saveMsg.includes('Failed') ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20'
          }`}
        >
          {saveMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        {/* Left nav */}
        <div className="space-y-1">
          {TABS.map((item) => (
            <button
              key={item}
              onClick={() => setActiveTab(item)}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-label transition-colors ${
                activeTab === item ? '' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              style={
                activeTab === item
                  ? { backgroundColor: 'rgba(0,229,255,0.1)', color: 'var(--primary)' }
                  : {}
              }
            >
              {item}
            </button>
          ))}
        </div>

        {/* Settings panels */}
        <div className="md:col-span-2 space-y-4">

          {/* Account */}
          {activeTab === 'Account' && (
            <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
              <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Account Settings</h3>
              <div className="space-y-4">
                {[
                  { label: 'Full Name', field: 'fullName', type: 'text' },
                  { label: 'Email', field: 'email', type: 'email' },
                  { label: 'Company', field: 'company', type: 'text' },
                  { label: 'Title', field: 'title', type: 'text' },
                ].map(({ label, field, type }) => (
                  <div key={field}>
                    <label className="text-xs text-slate-400 font-label uppercase tracking-wider mb-1 block">{label}</label>
                    <input
                      type={type}
                      value={formData[field as keyof typeof formData]}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      className="w-full border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-label transition-colors focus:border-[#00E5FF]/40"
                      style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
                    />
                  </div>
                ))}
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2.5 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {/* Team Members */}
          {activeTab === 'Team Members' && <TeamMembersTab />}

          {/* Notifications */}
          {activeTab === 'Notifications' && (
            <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
              <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Notifications</h3>
              <div className="space-y-3">
                {Object.entries(notifToggles).map(([label, on]) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">{label}</span>
                    <button
                      onClick={() => handleToggle(label)}
                      className="w-10 h-5 rounded-full relative transition-colors focus:outline-none"
                      style={{ backgroundColor: on ? 'var(--primary)' : 'var(--surface-container-highest)' }}
                      aria-label={`Toggle ${label}`}
                    >
                      <div
                        className="w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform"
                        style={{ transform: on ? 'translateX(20px)' : 'translateX(2px)' }}
                      />
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={handleSaveNotifications}
                className="mt-5 px-6 py-2.5 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90"
              >
                Save Preferences
              </button>
            </div>
          )}

          {/* Integrations */}
          {activeTab === 'Integrations' && <IntegrationsTab />}

          {/* Billing */}
          {activeTab === 'Billing' && <BillingTab />}

          {/* OpenHire AI */}
          {activeTab === 'OpenHire AI' && <AISettingsTab />}

          {/* Security */}
          {activeTab === 'Security' && (
            <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
              <h3 className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Security</h3>
              <p className="text-slate-400 text-sm mb-4">Password management, two-factor authentication, and session controls.</p>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 font-label uppercase tracking-wider mb-1 block">Current Password</label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData((prev) => ({ ...prev, currentPassword: e.target.value }))}
                    className="w-full border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-label focus:border-[#00E5FF]/40"
                    style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-label uppercase tracking-wider mb-1 block">New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData((prev) => ({ ...prev, newPassword: e.target.value }))}
                    className="w-full border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-label focus:border-[#00E5FF]/40"
                    style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
                  />
                </div>
                <button
                  onClick={handleChangePassword}
                  disabled={passwordSaving}
                  className="px-6 py-2.5 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90 disabled:opacity-50"
                >
                  {passwordSaving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
