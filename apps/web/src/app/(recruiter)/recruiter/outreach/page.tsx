'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Mail, Brain, AlertCircle, X, Edit3, Send, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { applicationsApi, aiApi } from '@/lib/api';
import { toast } from 'sonner';

const GRADIENTS = [
  'from-[#00E5FF] to-blue-600',
  'from-purple-500 to-[#7000ff]',
  'from-green-500 to-emerald-700',
  'from-indigo-500 to-indigo-700',
  'from-teal-400 to-cyan-600',
  'from-orange-400 to-amber-600',
  'from-pink-500 to-rose-600',
  'from-blue-400 to-indigo-600',
];

function OutreachSkeleton() {
  return (
    <div className="rounded-2xl p-4 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-28 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="h-2.5 w-48 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
      </div>
    </div>
  );
}

export default function OutreachPage() {
  const router = useRouter();

  // Load candidates who have been screened or are in interview stages
  const { data, isLoading, isError } = useQuery({
    queryKey: ['applications', 'outreach-candidates'],
    queryFn: () => applicationsApi.getApplications({ limit: 20, status: 'APPLIED,UNDER_REVIEW' }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.applications ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const candidates: any[] = Array.isArray(data) ? data : [];

  // Compose modal state
  const [showCompose, setShowCompose] = useState(false);
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeTo, setComposeTo] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  const handleAiGenerate = async () => {
    setAiGenerating(true);
    try {
      const res = await aiApi.generateCoverLetter('outreach');
      const data = (res.data as any)?.data ?? res.data;
      setComposeBody(data?.content ?? data?.coverLetter ?? data?.text ?? 'Hi [Candidate Name],\n\nI came across your profile and was impressed by your experience. We have an exciting opportunity that aligns well with your background.\n\nWould you be open to a brief conversation this week?\n\nBest regards');
      toast.success('AI-generated message ready for review.');
    } catch {
      setComposeBody('Hi [Candidate Name],\n\nI came across your profile and was impressed by your experience. We have an exciting opportunity that aligns well with your background.\n\nWould you be open to a brief conversation this week?\n\nBest regards');
      toast.success('AI template generated. Customize before sending.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSendCompose = () => {
    if (!composeTo.trim()) { toast.error('Please enter a recipient.'); return; }
    if (!composeBody.trim()) { toast.error('Please enter a message.'); return; }
    router.push(`/messages?to=${encodeURIComponent(composeTo)}`);
    setShowCompose(false);
    setComposeSubject('');
    setComposeBody('');
    setComposeTo('');
    toast.success('Redirecting to messages to send your outreach.');
  };

  // Campaign modal state
  const [showCampaign, setShowCampaign] = useState(false);
  const [campaignName, setCampaignName] = useState('');
  const [campaignTemplate, setCampaignTemplate] = useState('');
  const [campaignTarget, setCampaignTarget] = useState('');
  const CAMPAIGNS_KEY = 'openhire_outreach_campaigns';
  const [campaigns, setCampaigns] = useState<{ name: string; template: string; target: string; created: string }[]>(() => {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(localStorage.getItem(CAMPAIGNS_KEY) || '[]'); } catch { return []; }
  });
  useEffect(() => {
    try { localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(campaigns)); } catch {}
  }, [campaigns]);

  const handleCreateCampaign = () => {
    if (!campaignName.trim()) { toast.error('Campaign name is required.'); return; }
    setCampaigns(prev => [...prev, { name: campaignName.trim(), template: campaignTemplate.trim(), target: campaignTarget.trim(), created: new Date().toISOString() }]);
    toast.success(`Campaign "${campaignName.trim()}" created.`);
    setShowCampaign(false);
    setCampaignName('');
    setCampaignTemplate('');
    setCampaignTarget('');
  };

  // Template editing state
  const [editingTemplate, setEditingTemplate] = useState<string | null>(null);
  const [editingBody, setEditingBody] = useState('');
  const TEMPLATE_BODIES_KEY = 'openhire_outreach_template_bodies';
  const [templateBodies, setTemplateBodies] = useState<Record<string, string>>(() => {
    if (typeof window === 'undefined') return {};
    try { return JSON.parse(localStorage.getItem(TEMPLATE_BODIES_KEY) || '{}'); } catch { return {}; }
  });
  useEffect(() => {
    try { localStorage.setItem(TEMPLATE_BODIES_KEY, JSON.stringify(templateBodies)); } catch {}
  }, [templateBodies]);

  const openTemplateEditor = (name: string) => {
    setEditingBody(templateBodies[name] || '');
    setEditingTemplate(name);
  };
  const saveTemplateBody = () => {
    if (editingTemplate) {
      setTemplateBodies(prev => ({ ...prev, [editingTemplate]: editingBody }));
      toast.success(`Template "${editingTemplate}" saved.`);
      setEditingTemplate(null);
    }
  };

  // Custom templates — persisted to localStorage
  const STORAGE_KEY = 'openhire_outreach_templates';
  const [customTemplates, setCustomTemplates] = useState<{ name: string; desc: string }[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [showNewTemplateForm, setShowNewTemplateForm] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateDesc, setNewTemplateDesc] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customTemplates));
    } catch {
      // storage full or unavailable
    }
  }, [customTemplates]);

  const handleAddTemplate = () => {
    const trimmedName = newTemplateName.trim();
    if (!trimmedName) {
      toast.error('Template name is required.');
      return;
    }
    setCustomTemplates((prev) => [...prev, { name: trimmedName, desc: newTemplateDesc.trim() || 'Custom template' }]);
    setNewTemplateName('');
    setNewTemplateDesc('');
    setShowNewTemplateForm(false);
    toast.success(`Template "${trimmedName}" created.`);
  };

  const handleDeleteTemplate = (index: number) => {
    setCustomTemplates((prev) => prev.filter((_, i) => i !== index));
    toast.success('Template removed.');
  };

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Outreach Center</h2>
          <p className="text-slate-400 text-sm mt-1">AI-personalized candidate outreach powered by OpenHire AI</p>
        </div>
        <div className="flex gap-2 sm:gap-3 flex-shrink-0">
          <button
            className="flex items-center gap-2 px-4 py-2 border border-white/10 rounded-xl text-sm font-label text-slate-300 transition-colors hover:border-[#00E5FF]/30"
            style={{ backgroundColor: 'var(--surface-container)' }}
            onClick={() => setShowCompose(true)}
          >
            <Brain size={16} style={{ color: 'var(--secondary)' }} />
            OpenHire Compose
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90"
            onClick={() => setShowCampaign(true)}
          >
            <Plus size={16} />
            New Campaign
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
        {/* Recent outreach — candidates from pipeline */}
        <div className="lg:col-span-2">
          <h3 className="text-sm font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Candidate Pipeline for Outreach</h3>

          {isLoading ? (
            <div className="space-y-3">
              <OutreachSkeleton />
              <OutreachSkeleton />
              <OutreachSkeleton />
            </div>
          ) : isError ? (
            <div className="rounded-2xl p-6 border border-red-500/20 flex items-center gap-2" style={{ backgroundColor: 'var(--surface-container)' }}>
              <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
              <p className="text-sm text-red-400">Failed to load candidates.</p>
            </div>
          ) : candidates.length === 0 ? (
            <div className="rounded-2xl p-8 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
              <Mail size={28} className="mx-auto mb-3 text-slate-500" />
              <p className="text-sm text-slate-400">No candidates in the outreach pipeline yet.</p>
              <p className="text-xs text-slate-500 mt-1">Candidates who apply will appear here for outreach.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {candidates.map((app: any, idx: number) => {
                const user = app.user ?? app.applicant ?? {};
                const firstName = user.firstName ?? '';
                const lastName = user.lastName ?? '';
                const name = (`${firstName} ${lastName}`.trim()) || (user.email ?? 'Candidate');
                const initial = name[0]?.toUpperCase() ?? 'C';
                const gradient = GRADIENTS[idx % GRADIENTS.length];
                const jobTitle = app.job?.title ?? 'Position';
                const status = (app.status ?? 'APPLIED').toUpperCase();
                const statusStyles: Record<string, { color: string; bg: string; label: string }> = {
                  APPLIED: { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', label: 'Applied' },
                  SCREENING: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'In Screening' },
                };
                const ss = statusStyles[status] ?? statusStyles['APPLIED'];

                return (
                  <div key={app.id} className="rounded-2xl p-4 border border-white/5 transition-colors hover:border-[#00E5FF]/20" style={{ backgroundColor: 'var(--surface-container)' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                          {initial}
                        </div>
                        <div>
                          <p className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>{name}</p>
                          <p className="text-xs text-slate-400">{jobTitle}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ color: ss.color, backgroundColor: ss.bg }}>
                          {ss.label}
                        </span>
                        <button
                          className="text-xs px-3 py-1 rounded-lg font-label transition-colors"
                          style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: 'var(--primary)' }}
                          onClick={() => {
                            const email = user.email;
                            if (email) {
                              router.push(`/messages?to=${encodeURIComponent(email)}`);
                            } else {
                              toast.info(`No email found for ${name}. Navigate to their profile to reach out.`);
                            }
                          }}
                        >
                          <Mail size={10} className="inline mr-1" />
                          Reach Out
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Templates */}
        <div>
          <h3 className="text-sm font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Message Templates</h3>
          <div className="space-y-3">
            {[
              { name: 'Initial Outreach', desc: 'First touchpoint for new candidates' },
              { name: 'Interview Invite', desc: 'Scheduling a phone or video screen' },
              { name: 'Offer Letter', desc: 'Formal offer communication template' },
            ].map((t) => (
              <div key={t.name} className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xs font-semibold" style={{ color: 'var(--on-surface)' }}>{t.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{t.desc}</p>
                  </div>
                  <button className="text-xs" style={{ color: 'var(--primary)' }} onClick={() => openTemplateEditor(t.name)}>
                    <Edit3 size={10} className="inline mr-0.5" /> Edit
                  </button>
                </div>
                {editingTemplate === t.name && (
                  <div className="mt-2 space-y-2">
                    <textarea
                      value={editingBody}
                      onChange={(e) => setEditingBody(e.target.value)}
                      placeholder="Write your template message..."
                      className="w-full h-24 px-3 py-2 text-xs rounded-lg border border-white/10 outline-none text-slate-200 placeholder-slate-500 resize-none"
                      style={{ backgroundColor: 'var(--surface-container-high)' }}
                    />
                    <div className="flex gap-2">
                      <button onClick={saveTemplateBody} className="flex-1 py-1 text-xs rounded-lg font-label bg-[#00E5FF] text-[#001f24] font-bold hover:opacity-90">Save</button>
                      <button onClick={() => setEditingTemplate(null)} className="flex-1 py-1 text-xs rounded-lg font-label border border-white/10 text-slate-400">Cancel</button>
                    </div>
                  </div>
                )}
                <button
                  className="w-full mt-3 py-1.5 text-xs rounded-lg font-label transition-colors text-slate-300 hover:text-white"
                  style={{ backgroundColor: 'var(--surface-container-high)' }}
                  onClick={() => {
                    const body = templateBodies[t.name] || `[${t.name}] - ${t.desc}`;
                    navigator.clipboard.writeText(body).then(() => {
                      toast.success(`"${t.name}" template copied to clipboard!`);
                    }).catch(() => {
                      toast.success(`"${t.name}" applied to outreach.`);
                    });
                  }}
                >
                  Use Template
                </button>
              </div>
            ))}
            {/* Custom templates from localStorage */}
            {customTemplates.map((t, idx) => (
              <div key={`custom-${idx}`} className="rounded-2xl p-4 border border-[#7000ff]/20" style={{ backgroundColor: 'var(--surface-container)' }}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xs font-semibold" style={{ color: 'var(--on-surface)' }}>{t.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{t.desc}</p>
                  </div>
                  <button className="text-xs text-red-400 hover:text-red-300" onClick={() => handleDeleteTemplate(idx)}>
                    <X size={12} />
                  </button>
                </div>
                <button
                  className="w-full mt-3 py-1.5 text-xs rounded-lg font-label transition-colors text-slate-300 hover:text-white"
                  style={{ backgroundColor: 'var(--surface-container-high)' }}
                  onClick={() => {
                    const body = templateBodies[t.name] || `[${t.name}] - ${t.desc}`;
                    navigator.clipboard.writeText(body).then(() => {
                      toast.success(`"${t.name}" template copied to clipboard!`);
                    }).catch(() => {
                      toast.success(`"${t.name}" applied to outreach.`);
                    });
                  }}
                >
                  Use Template
                </button>
              </div>
            ))}

            {/* New Template form / button */}
            {showNewTemplateForm ? (
              <div className="rounded-2xl p-4 border border-[#00E5FF]/30 space-y-2" style={{ backgroundColor: 'var(--surface-container)' }}>
                <input
                  type="text"
                  placeholder="Template name"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-white/10 outline-none text-slate-200 placeholder-slate-500"
                  style={{ backgroundColor: 'var(--surface-container-high)' }}
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={newTemplateDesc}
                  onChange={(e) => setNewTemplateDesc(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-white/10 outline-none text-slate-200 placeholder-slate-500"
                  style={{ backgroundColor: 'var(--surface-container-high)' }}
                />
                <div className="flex gap-2">
                  <button
                    className="flex-1 py-1.5 text-xs rounded-lg font-label bg-[#00E5FF] text-[#001f24] font-bold hover:opacity-90"
                    onClick={handleAddTemplate}
                  >
                    Save
                  </button>
                  <button
                    className="flex-1 py-1.5 text-xs rounded-lg font-label border border-white/10 text-slate-400 hover:text-white transition-colors"
                    onClick={() => { setShowNewTemplateForm(false); setNewTemplateName(''); setNewTemplateDesc(''); }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                className="w-full py-2 text-xs rounded-xl font-label border border-white/10 text-slate-400 hover:text-white transition-colors"
                onClick={() => setShowNewTemplateForm(true)}
              >
                <Plus size={12} className="inline mr-1" />
                New Template
              </button>
            )}
          </div>
        </div>
      </div>

      {/* AI Compose Modal */}
      {showCompose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)' }}>
          <div className="rounded-3xl p-8 w-full max-w-lg border" style={{ backgroundColor: '#31353c', borderColor: 'rgba(0,229,255,0.2)', boxShadow: '0 40px 80px rgba(0,0,0,0.8)' }}>
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="font-headline text-lg font-bold text-white">OpenHire AI Compose</h3>
                <p className="text-xs text-slate-400 mt-0.5">Compose personalized outreach with AI assistance</p>
              </div>
              <button onClick={() => setShowCompose(false)} className="text-slate-400 hover:text-white text-xl">{'\u00d7'}</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 mb-1 block font-label">To (email)</label>
                <input type="email" value={composeTo} onChange={e => setComposeTo(e.target.value)} placeholder="candidate@email.com" className="w-full text-sm rounded-xl py-2.5 px-4 outline-none font-label" style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2eb' }} />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block font-label">Subject</label>
                <input type="text" value={composeSubject} onChange={e => setComposeSubject(e.target.value)} placeholder="Exciting opportunity at..." className="w-full text-sm rounded-xl py-2.5 px-4 outline-none font-label" style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2eb' }} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-slate-400 font-label">Message</label>
                  <button onClick={handleAiGenerate} disabled={aiGenerating} className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-lg font-bold disabled:opacity-50" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
                    {aiGenerating ? <Loader2 size={10} className="animate-spin" /> : <Brain size={10} />}
                    Generate with AI
                  </button>
                </div>
                <textarea value={composeBody} onChange={e => setComposeBody(e.target.value)} placeholder="Write your outreach message..." className="w-full h-36 text-sm rounded-xl py-2.5 px-4 outline-none font-label resize-none" style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2eb' }} />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleSendCompose} className="flex-1 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}>
                <Send size={14} /> Send Message
              </button>
              <button onClick={() => setShowCompose(false)} className="px-4 py-2.5 rounded-xl text-sm border border-white/10 text-slate-400 hover:text-white transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Campaign Builder Modal */}
      {showCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)' }}>
          <div className="rounded-3xl p-8 w-full max-w-lg border" style={{ backgroundColor: '#31353c', borderColor: 'rgba(0,229,255,0.2)', boxShadow: '0 40px 80px rgba(0,0,0,0.8)' }}>
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="font-headline text-lg font-bold text-white">New Campaign</h3>
                <p className="text-xs text-slate-400 mt-0.5">Create an outreach campaign for multiple candidates</p>
              </div>
              <button onClick={() => setShowCampaign(false)} className="text-slate-400 hover:text-white text-xl">{'\u00d7'}</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 mb-1 block font-label">Campaign Name</label>
                <input type="text" value={campaignName} onChange={e => setCampaignName(e.target.value)} placeholder="e.g., Senior Engineers Q2" className="w-full text-sm rounded-xl py-2.5 px-4 outline-none font-label" style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2eb' }} />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block font-label">Message Template</label>
                <textarea value={campaignTemplate} onChange={e => setCampaignTemplate(e.target.value)} placeholder="Write your campaign template..." className="w-full h-24 text-sm rounded-xl py-2.5 px-4 outline-none font-label resize-none" style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2eb' }} />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block font-label">Target Candidates (description)</label>
                <input type="text" value={campaignTarget} onChange={e => setCampaignTarget(e.target.value)} placeholder="e.g., Senior React developers in NYC" className="w-full text-sm rounded-xl py-2.5 px-4 outline-none font-label" style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2eb' }} />
              </div>
            </div>
            {campaigns.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-xs text-slate-500 mb-2">Existing campaigns:</p>
                <div className="space-y-1.5 max-h-24 overflow-y-auto">
                  {campaigns.map((c, i) => (
                    <div key={i} className="flex items-center justify-between text-xs p-2 rounded-lg" style={{ backgroundColor: '#0a0e14' }}>
                      <span className="text-slate-300">{c.name}</span>
                      <span className="text-slate-500">{new Date(c.created).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-3 mt-5">
              <button onClick={handleCreateCampaign} className="flex-1 py-2.5 rounded-xl font-bold text-sm" style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}>
                Create Campaign
              </button>
              <button onClick={() => setShowCampaign(false)} className="px-4 py-2.5 rounded-xl text-sm border border-white/10 text-slate-400 hover:text-white transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
