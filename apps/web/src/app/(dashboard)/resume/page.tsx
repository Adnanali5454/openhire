'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, Plus, Loader2, AlertCircle, FileText, Trash2, Brain } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { resumesApi, profileApi, aiApi } from '@/lib/api';

function ResumeSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-10 rounded-2xl" style={{ backgroundColor: 'var(--surface-container)' }} />
      <div className="h-32 rounded-2xl" style={{ backgroundColor: 'var(--surface-container)' }} />
      <div className="h-24 rounded-2xl" style={{ backgroundColor: 'var(--surface-container)' }} />
    </div>
  );
}

function formatPeriod(startDate: string | null | undefined, endDate: string | null | undefined, current?: boolean) {
  if (!startDate) return '';
  const start = new Date(startDate).getFullYear();
  const end = current || !endDate ? 'Present' : new Date(endDate).getFullYear();
  return `${start} – ${end}`;
}

export default function ResumePage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [summary, setSummary] = useState('');
  const [summaryEdited, setSummaryEdited] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [targetRoleEdited, setTargetRoleEdited] = useState(false);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [atsResults, setAtsResults] = useState<Record<string, any>>({});

  const atsMutation = useMutation({
    mutationFn: ({ resumeId, resumeText }: { resumeId: string; resumeText: string }) =>
      aiApi.analyzeATS({ resumeText }),
    onSuccess: (response: any, variables) => {
      const result = response.data?.data ?? response.data;
      setAtsResults(prev => ({ ...prev, [variables.resumeId]: result }));
    },
    onError: () => toast.error('ATS analysis failed. Please try again.'),
  });

  // Load profile data (for experience, skills, name etc.)
  const { data: profileData, isLoading: loadingProfile } = useQuery({
    queryKey: ['profile'],
    queryFn: () => profileApi.getProfile().then((r: any) => r.data?.data ?? r.data),
    staleTime: 60_000,
  });

  // Populate bio/headline from profile when first loaded (replaces removed onSuccess)
  React.useEffect(() => {
    if (!profileData) return;
    const d = profileData as any;
    if (!summaryEdited && d?.bio) setSummary(d.bio);
    if (!targetRoleEdited && d?.headline) setTargetRole(d.headline);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileData]);

  // Load resumes list
  const { data: resumesData, isLoading: loadingResumes, isError: resumesError } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumesApi.getResumes().then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.resumes ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const deleteResumeMutation = useMutation({
    mutationFn: (id: string) => resumesApi.deleteResume(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] }),
  });

  const setPrimaryMutation = useMutation({
    mutationFn: (id: string) => resumesApi.setPrimaryResume(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] }),
  });

  const createResumeMutation = useMutation({
    mutationFn: (data: any) => resumesApi.createResume(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] }),
  });

  const profile: any = profileData ?? {};
  const resumes: any[] = Array.isArray(resumesData) ? resumesData : [];
  const primaryResume = resumes.find((r: any) => r.isPrimary) ?? resumes[0] ?? null;

  const firstName = profile.firstName ?? profile.user?.firstName ?? '';
  const lastName = profile.lastName ?? profile.user?.lastName ?? '';
  const fullName = `${firstName} ${lastName}`.trim() || 'Your Name';
  const email = profile.email ?? profile.user?.email ?? '';
  const phone = profile.phone ?? '';
  const location = profile.location ?? '';
  const linkedinUrl = profile.linkedinUrl ?? '';
  const experience: any[] = profile.experience ?? profile.workExperience ?? [];
  const education: any[] = profile.education ?? [];
  const skills: any[] = profile.skills ?? [];

  // Export PDF for a resume
  const handleExportPdf = async (resumeId?: string) => {
    const id = resumeId ?? primaryResume?.id;
    if (!id) {
      // No saved resume — create one first from profile data then export
      try {
        setExportingId('creating');
        const newResume = await resumesApi.createResume({
          title: targetRole || 'My Resume',
          summary: summary,
          targetRole: targetRole,
        });
        const newData = newResume.data as any;
        const newId = newData?.data?.id ?? newData?.id;
        if (newId) {
          setExportingId(newId);
          const pdfResponse = await resumesApi.generatePdf(newId);
          const blob = new Blob([pdfResponse.data as any], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `resume-${newId}.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          queryClient.invalidateQueries({ queryKey: ['resumes'] });
        }
      } catch (e) {
        console.error('Export failed:', e);
        toast.error('Failed to export resume. Please try again.');
      } finally {
        setExportingId(null);
      }
      return;
    }
    try {
      setExportingId(id);
      const pdfResponse = await resumesApi.generatePdf(id);
      const blob = new Blob([pdfResponse.data as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('PDF export failed:', e);
      toast.error('PDF export failed. Please try again.');
    } finally {
      setExportingId(null);
    }
  };

  // Import resume file
  const handleImportClick = () => {
    setImportError('');
    setImportSuccess('');
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (!allowed.includes(file.type)) {
      setImportError('Please upload a PDF, DOC, DOCX, or TXT file.');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', file.name.replace(/\.[^.]+$/, ''));
      await resumesApi.importResume(formData);
      setImportSuccess('Resume imported successfully!');
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    } catch (err) {
      setImportError('Import failed. Please try again.');
    }
    // Reset input
    e.target.value = '';
  };

  const handleCreateNewResume = async () => {
    try {
      await createResumeMutation.mutateAsync({
        title: `Resume – ${new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`,
        summary: summary || profile.bio || '',
        targetRole: targetRole || profile.headline || '',
      });
    } catch (e) {
      console.error('Create failed:', e);
    }
  };

  return (
    <div className="p-4 md:p-8">
      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>AI Resume Builder</h2>
          <p className="text-slate-400 text-sm mt-1">OpenHire-powered ATS optimization and real-time scoring</p>
        </div>
        <div className="flex gap-2 sm:gap-3 flex-shrink-0">
          <button
            onClick={handleImportClick}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 border border-white/10 rounded-xl text-sm font-label hover:opacity-80 text-slate-300 transition-colors"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            <Upload size={16} />
            Import
          </button>
          <button
            onClick={() => handleExportPdf()}
            disabled={exportingId !== null}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90 disabled:opacity-50"
          >
            {exportingId !== null ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            Export PDF
          </button>
        </div>
      </div>

      {/* Import feedback */}
      {importError && (
        <div className="rounded-2xl p-3 border border-red-500/20 mb-4 flex items-center gap-2" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
          <p className="text-xs text-red-400">{importError}</p>
        </div>
      )}
      {importSuccess && (
        <div className="rounded-2xl p-3 border border-green-500/20 mb-4" style={{ backgroundColor: 'var(--surface-container)' }}>
          <p className="text-xs text-green-400">{importSuccess}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Editor panel */}
        <div className="md:col-span-2 space-y-4">

          {/* Saved resumes list */}
          <div className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>My Resumes</h3>
              <button
                onClick={handleCreateNewResume}
                disabled={createResumeMutation.isPending}
                className="text-xs flex items-center gap-1 disabled:opacity-50"
                style={{ color: 'var(--primary)' }}
              >
                {createResumeMutation.isPending ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
                New
              </button>
            </div>
            {loadingResumes ? (
              <div className="space-y-2">
                {[1, 2].map(i => <div key={i} className="h-10 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />)}
              </div>
            ) : resumesError ? (
              <p className="text-xs text-red-400">Failed to load resumes.</p>
            ) : resumes.length === 0 ? (
              <div className="text-center py-4">
                <FileText size={24} className="mx-auto mb-2 text-slate-500" />
                <p className="text-xs text-slate-400">No resumes yet.</p>
                <button
                  onClick={handleCreateNewResume}
                  className="mt-2 text-xs underline"
                  style={{ color: 'var(--primary)' }}
                >
                  Create one from your profile
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {resumes.map((resume: any) => {
                  const atsData = atsResults[resume.id];
                  const isAnalyzing = atsMutation.isPending && atsMutation.variables?.resumeId === resume.id;
                  return (
                  <div key={resume.id}>
                    <div
                      className="flex items-center justify-between p-3 rounded-xl border border-white/5"
                      style={{ backgroundColor: 'var(--surface-container-high)' }}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate" style={{ color: 'var(--on-surface)' }}>
                          {resume.title ?? 'Untitled Resume'}
                          {resume.isPrimary && (
                            <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(0,229,255,0.15)', color: 'var(--primary)' }}>
                              Primary
                            </span>
                          )}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {new Date(resume.updatedAt ?? resume.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 ml-2">
                        <button
                          onClick={() => atsMutation.mutate({ resumeId: resume.id, resumeText: resume.content?.summary ?? resume.summary ?? '' })}
                          disabled={isAnalyzing}
                          className="text-slate-400 hover:text-[#00E5FF] transition-colors"
                          title="ATS Score"
                          aria-label="Analyze ATS Score"
                        >
                          {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <Brain size={14} />}
                        </button>
                        <button
                          onClick={() => handleExportPdf(resume.id)}
                          disabled={exportingId === resume.id}
                          className="text-slate-400 hover:text-white transition-colors"
                          title="Export PDF"
                          aria-label="Export PDF"
                        >
                          {exportingId === resume.id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                        </button>
                        {!resume.isPrimary && (
                          <button
                            onClick={() => setPrimaryMutation.mutate(resume.id)}
                            className="text-[10px] text-slate-400 hover:text-white"
                            title="Set as primary"
                            aria-label="Set as primary resume"
                          >
                            ★
                          </button>
                        )}
                        {deleteConfirmId === resume.id ? (
                          <span className="flex items-center gap-1">
                            <button onClick={() => { deleteResumeMutation.mutate(resume.id); setDeleteConfirmId(null); }} className="text-xs text-red-400 hover:text-red-300 font-medium">Delete?</button>
                            <button onClick={() => setDeleteConfirmId(null)} className="text-xs text-slate-500 hover:text-slate-300">Cancel</button>
                          </span>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(resume.id)}
                            className="text-red-400/60 hover:text-red-400 transition-colors"
                            title="Delete"
                            aria-label="Delete resume"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                    {/* ATS Score inline panel */}
                    {atsData && (
                      <div className="mt-2 p-3 rounded-xl border border-[#00E5FF]/20" style={{ backgroundColor: '#1c2026' }}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold" style={{ color: 'var(--primary)' }}>ATS Score</span>
                          <button onClick={() => setAtsResults(prev => { const next = { ...prev }; delete next[resume.id]; return next; })} className="text-[10px] text-slate-500 hover:text-slate-300">Close</button>
                        </div>
                        {(() => {
                          const score = atsData.score ?? atsData.atsScore ?? 0;
                          const barColor = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
                          return (
                            <>
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-lg font-bold" style={{ color: barColor }}>{score}</span>
                                <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: '#262a31' }}>
                                  <div className="h-2 rounded-full transition-all" style={{ width: `${score}%`, backgroundColor: barColor }} />
                                </div>
                              </div>
                            </>
                          );
                        })()}
                        {(atsData.suggestions ?? atsData.recommendations ?? []).length > 0 && (
                          <div className="space-y-1 mt-2">
                            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Suggestions</p>
                            {(atsData.suggestions ?? atsData.recommendations ?? []).slice(0, 5).map((s: string, i: number) => (
                              <p key={i} className="text-[11px] text-slate-300 flex gap-1.5">
                                <span className="text-[#00E5FF] flex-shrink-0">-</span>
                                {s}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Target role */}
          <div className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <label className="text-xs text-slate-400 font-label uppercase tracking-wider mb-2 block">Target Role</label>
            {loadingProfile ? (
              <div className="h-9 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
            ) : (
              <input
                value={targetRole}
                onChange={(e) => { setTargetRole(e.target.value); setTargetRoleEdited(true); }}
                className="w-full border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-label transition-colors focus:border-[#00E5FF]/40"
                style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
                placeholder="e.g. Senior Product Manager"
              />
            )}
          </div>

          {/* Experience from profile */}
          <div className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Experience</h3>
              <a href="/profile" className="text-xs" style={{ color: 'var(--primary)' }}>Edit in Profile →</a>
            </div>
            {loadingProfile ? (
              <div className="space-y-2">
                {[1, 2].map(i => <div key={i} className="h-12 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />)}
              </div>
            ) : experience.length === 0 ? (
              <div className="text-center py-3">
                <p className="text-xs text-slate-400">No experience added yet.</p>
                <a href="/profile" className="text-xs underline" style={{ color: 'var(--primary)' }}>Add experience in your profile →</a>
              </div>
            ) : (
              <div className="space-y-2">
                {experience.map((exp: any, i: number) => (
                  <div
                    key={exp.id ?? i}
                    className="p-3 rounded-xl border border-white/5"
                    style={{ backgroundColor: 'var(--surface-container-high)' }}
                  >
                    <p className="text-xs font-semibold" style={{ color: 'var(--on-surface)' }}>
                      {exp.title ?? exp.position} · {exp.company ?? exp.companyName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatPeriod(exp.startDate, exp.endDate, exp.current)} {exp.location ? `· ${exp.location}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Skills from profile */}
          <div className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Skills</h3>
              <a href="/profile" className="text-xs" style={{ color: 'var(--primary)' }}>Edit in Profile →</a>
            </div>
            {loadingProfile ? (
              <div className="h-16 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
            ) : skills.length === 0 ? (
              <div className="text-center py-2">
                <p className="text-xs text-slate-400">No skills added yet.</p>
                <a href="/profile" className="text-xs underline" style={{ color: 'var(--primary)' }}>Add skills in your profile →</a>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill: any, i: number) => {
                  const skillName = typeof skill === 'string' ? skill : (skill.name ?? skill.skill ?? '');
                  return (
                    <span
                      key={i}
                      className="text-xs px-2 py-1 rounded-full"
                      style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: 'var(--primary)' }}
                    >
                      {skillName}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Summary</h3>
            </div>
            {loadingProfile ? (
              <div className="h-24 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
            ) : (
              <textarea
                value={summary}
                onChange={(e) => { setSummary(e.target.value); setSummaryEdited(true); }}
                className="w-full border border-white/5 rounded-xl px-4 py-3 text-xs outline-none focus:border-[#00E5FF]/40 resize-none h-24 font-body"
                style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
                placeholder="Write your professional summary..."
              />
            )}
          </div>
        </div>

        {/* Live preview — built from real profile data */}
        <div className="md:col-span-2 bg-white rounded-2xl p-6 text-gray-900 h-fit md:sticky md:top-20">
          {loadingProfile ? (
            <div className="animate-pulse space-y-3">
              <div className="h-6 w-48 bg-gray-200 rounded" />
              <div className="h-4 w-64 bg-gray-100 rounded" />
              <div className="h-px bg-gray-200 my-4" />
              <div className="h-3 w-full bg-gray-100 rounded" />
              <div className="h-3 w-5/6 bg-gray-100 rounded" />
            </div>
          ) : (
            <>
              <div className="border-b border-gray-200 pb-4 mb-4">
                <h2 className="text-xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>{fullName}</h2>
                <p className="text-sm text-gray-500">
                  {[location, email, phone].filter(Boolean).join(' · ')}
                </p>
                {linkedinUrl && <p className="text-sm text-gray-500">{linkedinUrl.replace(/^https?:\/\//, '')}</p>}
              </div>

              {summary && (
                <div className="mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Summary</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{summary}</p>
                </div>
              )}

              {experience.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Experience</h3>
                  <div className="space-y-3">
                    {experience.slice(0, 3).map((exp: any, i: number) => (
                      <div key={exp.id ?? i}>
                        <div className="flex justify-between">
                          <p className="text-xs font-bold">{exp.title ?? exp.position}</p>
                          <p className="text-xs text-gray-500">{formatPeriod(exp.startDate, exp.endDate, exp.current)}</p>
                        </div>
                        <p className="text-xs text-gray-500 mb-1">{exp.company ?? exp.companyName}{exp.location ? ` · ${exp.location}` : ''}</p>
                        {exp.description && (
                          <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">{exp.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {education.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Education</h3>
                  {education.slice(0, 2).map((edu: any, i: number) => (
                    <div key={edu.id ?? i} className="mb-2">
                      <div className="flex justify-between">
                        <p className="text-xs font-bold">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</p>
                        <p className="text-xs text-gray-500">{formatPeriod(edu.startDate, edu.endDate)}</p>
                      </div>
                      <p className="text-xs text-gray-500">{edu.institution ?? edu.school}</p>
                    </div>
                  ))}
                </div>
              )}

              {skills.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Skills</h3>
                  <p className="text-xs text-gray-600">
                    {skills.slice(0, 10).map((s: any) => typeof s === 'string' ? s : (s.name ?? s.skill ?? '')).filter(Boolean).join(' · ')}
                  </p>
                </div>
              )}

              {!summary && experience.length === 0 && skills.length === 0 && (
                <div className="text-center py-6">
                  <p className="text-sm text-gray-400">Complete your profile to see a preview here.</p>
                  <a href="/profile" className="text-xs text-blue-500 underline mt-1 block">Go to My Profile →</a>
                </div>
              )}
            </>
          )}
        </div>

        {/* ATS Score panel — shown as informational UI, computed from profile completeness */}
        <div className="md:col-span-1 space-y-4">
          <div className="rounded-2xl p-4 border border-[#00E5FF]/20" style={{ backgroundColor: 'var(--surface-container)' }}>
            <h3 className="text-sm font-semibold font-headline mb-3" style={{ color: 'var(--primary)' }}>Profile Strength</h3>
            {loadingProfile ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-4 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />)}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-20 h-20">
                    {(() => {
                      const checks = [
                        !!profile.bio,
                        !!profile.headline,
                        experience.length > 0,
                        education.length > 0,
                        skills.length > 0,
                        !!profile.location,
                        !!profile.phone,
                        !!profile.linkedinUrl,
                      ];
                      const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
                      const color = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
                      return (
                        <>
                          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1c2026" strokeWidth="3" />
                            <circle cx="18" cy="18" r="15.9" fill="none" stroke={color} strokeWidth="3" strokeDasharray={`${score} 100`} strokeLinecap="round" />
                          </svg>
                          <span className="absolute inset-0 flex items-center justify-center text-xl font-bold font-headline" style={{ color }}>
                            {score}
                          </span>
                        </>
                      );
                    })()}
                  </div>
                </div>
                <div className="space-y-2">
                  {[
                    { label: 'Summary', done: !!profile.bio },
                    { label: 'Headline', done: !!profile.headline },
                    { label: 'Experience', done: experience.length > 0 },
                    { label: 'Education', done: education.length > 0 },
                    { label: 'Skills', done: skills.length > 0 },
                    { label: 'Location', done: !!profile.location },
                    { label: 'Contact Info', done: !!profile.phone },
                    { label: 'LinkedIn URL', done: !!profile.linkedinUrl },
                  ].map((item) => (
                    <div key={item.label} className="flex justify-between text-xs">
                      <span className="text-slate-400">{item.label}</span>
                      <span style={{ color: item.done ? '#10b981' : '#ef4444' }}>{item.done ? '✓' : '✗'}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <h3 className="text-sm font-semibold font-headline mb-3" style={{ color: 'var(--on-surface)' }}>Tips</h3>
            <div className="space-y-2">
              {[
                'Quantify your achievements with metrics and numbers.',
                'Use strong action verbs at the start of bullet points.',
                'Tailor your resume for each role you apply to.',
              ].map((s, i) => (
                <div
                  key={i}
                  className="p-2 rounded-xl text-xs text-slate-300"
                  style={{ backgroundColor: 'var(--surface-container-high)' }}
                >
                  {s}
                </div>
              ))}
            </div>
          </div>

          {resumes.length === 0 && (
            <div className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
              <h3 className="text-sm font-semibold font-headline mb-2" style={{ color: 'var(--on-surface)' }}>Get Started</h3>
              <p className="text-xs text-slate-400 mb-3">Create your first resume to enable PDF export.</p>
              <button
                onClick={handleCreateNewResume}
                disabled={createResumeMutation.isPending}
                className="w-full py-2 text-xs rounded-xl font-label disabled:opacity-50"
                style={{ backgroundColor: 'rgba(0,229,255,0.15)', color: 'var(--primary)' }}
              >
                {createResumeMutation.isPending ? 'Creating…' : 'Create Resume'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
