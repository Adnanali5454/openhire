'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Search, Bookmark, AlertCircle, Bell, BellRing, X } from 'lucide-react';
import { jobsApi, savedSearchApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const JOB_TYPES = ['All Types', 'Full-time', 'Part-time', 'Contract', 'Remote'];
const JOB_LEVELS = ['All Levels', 'Entry', 'Mid-level', 'Senior', 'Director', 'VP/C-Suite'];
const SALARY_RANGES = ['Any Salary', '$80k+', '$100k+', '$150k+', '$200k+'];

const SALARY_MIN: Record<string, number> = {
  '$80k+': 80000, '$100k+': 100000, '$150k+': 150000, '$200k+': 200000,
};

const TYPE_MAP: Record<string, string> = {
  'Full-time': 'FULL_TIME', 'Part-time': 'PART_TIME', 'Contract': 'CONTRACT', 'Remote': 'REMOTE',
};

const LEVEL_MAP: Record<string, string> = {
  'Entry': 'ENTRY', 'Mid-level': 'MID', 'Senior': 'SENIOR', 'Director': 'LEAD', 'VP/C-Suite': 'EXECUTIVE',
};

const SORT_OPTIONS = [
  { label: 'Best Match', value: 'relevance' },
  { label: 'Newest', value: 'newest' },
  { label: 'Salary High', value: 'salary_desc' },
];

function JobCardSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="space-y-1.5">
            <div className="h-3.5 w-32 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
            <div className="h-3 w-20 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          </div>
        </div>
      </div>
      <div className="flex gap-2 mb-3">
        {[1, 2, 3].map(i => <div key={i} className="h-6 w-16 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />)}
      </div>
      <div className="space-y-1 mb-4">
        <div className="h-3 w-full rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="h-3 w-3/4 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
    </div>
  );
}

function formatSalary(min?: number, max?: number, currency = 'USD') {
  if (!min && !max) return null;
  const fmt = (n: number) => n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`;
  if (min && max) return `${fmt(min)}–${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return null;
}

function formatJobType(type: string) {
  return type?.replace(/_/g, '-').toLowerCase().replace(/^./, c => c.toUpperCase()) ?? type;
}

const GRADIENT_COLORS = [
  'from-blue-500 to-blue-700', 'from-purple-500 to-purple-800', 'from-red-500 to-pink-600',
  'from-orange-400 to-red-500', 'from-indigo-500 to-indigo-800', 'from-teal-400 to-cyan-600',
  'from-green-500 to-emerald-700', 'from-fuchsia-500 to-pink-700',
];

export default function JobsPage() {
  const { user } = useAuth();
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);
  const [jobType, setJobType] = useState('All Types');
  const [level, setLevel] = useState('All Levels');
  const [salary, setSalary] = useState('Any Salary');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('newest');
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [savingJob, setSavingJob] = useState<string | null>(null);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const JOB_ALERTS_KEY = 'openhire_job_alerts';
  const [jobAlerts, setJobAlerts] = useState<{ query: string; type: string; level: string; salary: string; created: string }[]>(() => {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(localStorage.getItem(JOB_ALERTS_KEY) || '[]'); } catch { return []; }
  });
  useEffect(() => {
    try { localStorage.setItem(JOB_ALERTS_KEY, JSON.stringify(jobAlerts)); } catch {}
  }, [jobAlerts]);

  const hasActiveAlert = jobAlerts.some(a =>
    a.query === (searchInput || 'All') && a.type === jobType && a.level === level
  );

  const handleCreateAlert = async () => {
    const alert = { query: searchInput || 'All', type: jobType, level, salary, created: new Date().toISOString() };
    setJobAlerts(prev => [...prev, alert]);
    setShowAlertModal(false);
    try {
      await savedSearchApi.create({
        name: searchInput || 'All jobs',
        query: searchInput || undefined,
        filters: { type: jobType, level, salary },
        alertEnabled: true,
      });
      toast.success('Job alert created! You will be notified when matching jobs are posted.');
    } catch {
      toast.success('Job alert saved on this device.');
    }
  };

  const handleRemoveAlert = (idx: number) => {
    setJobAlerts(prev => prev.filter((_, i) => i !== idx));
    toast.success('Job alert removed.');
  };

  // Load saved jobs from API on mount
  useEffect(() => {
    if (user) {
      jobsApi.getSavedJobs().then((res: any) => {
        const saved = res.data?.data || res.data || [];
        const ids = Array.isArray(saved) ? saved.map((j: any) => j.id || j.jobId) : [];
        setSavedJobs(ids.filter(Boolean));
      }).catch(() => {});
    }
  }, [user]);

  const toggleSave = async (id: string) => {
    if (!user) {
      toast.info('Please sign in to save jobs');
      return;
    }
    if (savingJob) return; // prevent double-click
    setSavingJob(id);
    try {
      if (savedJobs.includes(id)) {
        await jobsApi.unsaveJob(id);
        setSavedJobs(prev => prev.filter(j => j !== id));
        toast.success('Job removed from saved');
      } else {
        await jobsApi.saveJob(id);
        setSavedJobs(prev => [...prev, id]);
        toast.success('Job saved successfully');
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to save job');
    } finally {
      setSavingJob(null);
    }
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['jobs', page, searchQuery, jobType, level, salary, sortBy],
    queryFn: () => jobsApi.getJobs({
      page,
      limit: 12,
      q: searchQuery || undefined,
      type: TYPE_MAP[jobType] || undefined,
      experienceLevel: LEVEL_MAP[level] || undefined,
      salaryMin: SALARY_MIN[salary] || undefined,
      sort: sortBy || undefined,
    }).then(r => (r.data as any)?.data ?? r.data),
    placeholderData: (prev: any) => prev,
  });

  const jobs: any[] = data?.jobs ?? data ?? [];
  const totalPages: number = data?.totalPages ?? 1;
  const total: number = data?.total ?? jobs.length;

  const clearFilters = () => {
    setSearchInput(''); setSearchQuery(''); setJobType('All Types'); setLevel('All Levels'); setSalary('Any Salary'); setPage(1);
  };

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>
            {user ? 'Job Discovery' : 'Browse Jobs'}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {user
              ? <>AI-curated roles matching your profile · <span style={{ color: 'var(--primary)' }}>{total} active matches</span></>
              : <>{total} open positions available</>
            }
          </p>
        </div>
        <div className="flex gap-3 self-start sm:self-auto">
          {user && (
            <button
              onClick={() => setShowAlertModal(true)}
              className="flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-label transition-colors relative"
              style={{
                backgroundColor: hasActiveAlert ? 'rgba(0,229,255,0.08)' : 'var(--surface-container)',
                borderColor: hasActiveAlert ? 'rgba(0,229,255,0.3)' : 'rgba(255,255,255,0.1)',
                color: hasActiveAlert ? '#00E5FF' : '#cbd5e1',
              }}
            >
              {hasActiveAlert ? <BellRing size={14} /> : <Bell size={14} />}
              Job Alerts
              {jobAlerts.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-[10px] font-bold rounded-full flex items-center justify-center" style={{ backgroundColor: '#00E5FF', color: '#001f24' }}>
                  {jobAlerts.length}
                </span>
              )}
            </button>
          )}
          <button
            onClick={async () => {
              if (!user) { toast.info('Please sign in to save searches'); return; }
              try {
                await savedSearchApi.create({
                  name: searchInput || 'All jobs',
                  query: searchInput || undefined,
                  filters: { type: jobType, level, salary },
                  alertEnabled: false,
                });
                toast.success('Search saved! Find it under Job Alerts.');
              } catch {
                toast.error('Could not save search. Please try again.');
              }
            }}
            className="flex items-center gap-2 px-4 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90"
          >
            Save Search
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl p-4 mb-6 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full border border-white/5 rounded-xl py-2.5 pl-9 pr-4 text-sm outline-none font-label placeholder-slate-500 transition-colors focus:border-[#00E5FF]/40"
              style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
              placeholder="Job title, company, keyword..."
            />
          </div>
          <select value={jobType} onChange={(e) => { setJobType(e.target.value); setPage(1); }}
            className="border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-label text-slate-300"
            style={{ backgroundColor: 'var(--surface-container-high)' }}>
            {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <select value={level} onChange={(e) => { setLevel(e.target.value); setPage(1); }}
            className="border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-label text-slate-300"
            style={{ backgroundColor: 'var(--surface-container-high)' }}>
            {JOB_LEVELS.map(l => <option key={l}>{l}</option>)}
          </select>
          <select value={salary} onChange={(e) => { setSalary(e.target.value); setPage(1); }}
            className="border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-label text-slate-300"
            style={{ backgroundColor: 'var(--surface-container-high)' }}>
            {SALARY_RANGES.map(s => <option key={s}>{s}</option>)}
          </select>
          <button onClick={clearFilters} className="px-4 py-2.5 text-slate-400 text-sm hover:text-white transition-colors">Clear</button>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-400">
          {isLoading ? 'Loading…' : <><span className="font-semibold" style={{ color: 'var(--on-surface)' }}>{total}</span> roles found</>}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
            className="bg-transparent text-sm outline-none font-label cursor-pointer"
            style={{ color: 'var(--primary)' }}
          >
            {SORT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <div className="rounded-2xl p-8 text-center border border-red-500/20" style={{ backgroundColor: 'rgba(239,68,68,0.05)' }}>
          <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
          <p className="text-white font-semibold mb-1">Failed to load jobs</p>
          <p className="text-slate-400 text-sm">Please check your connection or try again later.</p>
        </div>
      )}

      {/* Job Grid */}
      {!isError && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)
            : jobs.length === 0
              ? (
                <div className="col-span-2 rounded-2xl p-12 text-center border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
                  <p className="text-white font-semibold mb-2">No jobs found</p>
                  <p className="text-slate-400 text-sm mb-4">Try adjusting your filters or search query.</p>
                  <button onClick={clearFilters} className="px-5 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm">Clear Filters</button>
                </div>
              )
              : jobs.map((job: any, idx: number) => {
                  const gradient = GRADIENT_COLORS[idx % GRADIENT_COLORS.length];
                  const salaryStr = formatSalary(job.salaryMin, job.salaryMax, job.currency);
                  const initial = (job.company?.name ?? job.title ?? '?').charAt(0).toUpperCase();

                  return (
                    <Link key={job.id} href={`/jobs/${job.slug ?? job.id}`}>
                      <div
                        className="rounded-2xl p-5 border border-white/5 hover:border-[#00E5FF]/20 transition-all hover:-translate-y-0.5 cursor-pointer group h-full"
                        style={{ backgroundColor: 'var(--surface-container)' }}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            {job.company?.logo ? (
                              <img src={job.company.logo} alt={job.company.name} className="w-10 h-10 rounded-xl object-cover" />
                            ) : (
                              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold`}>
                                {initial}
                              </div>
                            )}
                            <div>
                              <p className="font-semibold font-headline text-sm" style={{ color: 'var(--on-surface)' }}>{job.title}</p>
                              <p className="text-xs text-slate-400">{job.company?.name ?? '—'}</p>
                            </div>
                          </div>
                          <button
                            onClick={(e) => { e.preventDefault(); toggleSave(job.id); }}
                            className="transition-colors"
                            style={{ color: savedJobs.includes(job.id) ? 'var(--primary)' : '#475569' }}
                          >
                            <Bookmark size={18} fill={savedJobs.includes(job.id) ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {job.location && <span className="text-xs text-slate-300 px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>{job.location}</span>}
                          {job.type && <span className="text-xs text-slate-300 px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>{formatJobType(job.type)}</span>}
                          {salaryStr && <span className="text-xs text-slate-300 px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>{salaryStr}</span>}
                        </div>
                        <p className="text-xs text-slate-400 mb-4 line-clamp-2">{job.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">
                            {job.createdAt ? new Date(job.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                          </span>
                          <span className="opacity-0 group-hover:opacity-100 px-4 py-1.5 bg-[#00E5FF] text-[#001f24] font-bold rounded-lg text-xs transition-all font-label">
                            View Job →
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="w-8 h-8 rounded-lg text-slate-400 text-sm transition-colors disabled:opacity-40" style={{ backgroundColor: 'var(--surface-container)' }}>‹</button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            const p = totalPages <= 5 ? i + 1 : page <= 3 ? i + 1 : page >= totalPages - 2 ? totalPages - 4 + i : page - 2 + i;
            return (
              <button key={p} onClick={() => setPage(p)}
                className="w-8 h-8 rounded-lg text-sm transition-colors"
                style={p === page ? { backgroundColor: 'var(--primary)', color: '#001f24', fontWeight: 700 } : { backgroundColor: 'var(--surface-container)', color: '#94a3b8' }}>
                {p}
              </button>
            );
          })}
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="w-8 h-8 rounded-lg text-slate-400 text-sm transition-colors disabled:opacity-40" style={{ backgroundColor: 'var(--surface-container)' }}>›</button>
        </div>
      )}

      {/* Job Alerts Modal */}
      {showAlertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)' }}>
          <div className="rounded-3xl p-8 w-full max-w-md border" style={{ backgroundColor: '#31353c', borderColor: 'rgba(0,229,255,0.2)', boxShadow: '0 40px 80px rgba(0,0,0,0.8)' }}>
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="font-headline text-lg font-bold text-white">Job Alerts</h3>
                <p className="text-xs text-slate-400 mt-0.5">Get notified when matching jobs are posted</p>
              </div>
              <button onClick={() => setShowAlertModal(false)} className="text-slate-400 hover:text-white text-xl">{'\u00d7'}</button>
            </div>

            {/* Current filter summary */}
            <div className="p-4 rounded-xl border border-white/10 mb-4" style={{ backgroundColor: '#0a0e14' }}>
              <p className="text-xs text-slate-500 mb-2 font-label">Current search filters:</p>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
                  {searchInput || 'All Jobs'}
                </span>
                {jobType !== 'All Types' && (
                  <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'rgba(209,188,255,0.1)', color: '#d1bcff' }}>{jobType}</span>
                )}
                {level !== 'All Levels' && (
                  <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'rgba(251,146,60,0.1)', color: '#fb923c' }}>{level}</span>
                )}
                {salary !== 'Any Salary' && (
                  <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: '#6ee7b7' }}>{salary}</span>
                )}
              </div>
            </div>

            <button
              onClick={handleCreateAlert}
              disabled={hasActiveAlert}
              className="w-full py-2.5 rounded-xl font-bold text-sm mb-4 disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}
            >
              {hasActiveAlert ? 'Alert Already Active' : 'Create Alert for Current Filters'}
            </button>

            {/* Existing alerts */}
            {jobAlerts.length > 0 && (
              <div>
                <p className="text-xs text-slate-500 mb-2 font-label">Active alerts:</p>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {jobAlerts.map((alert, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl border border-white/5" style={{ backgroundColor: '#0a0e14' }}>
                      <div>
                        <p className="text-xs font-semibold text-white">{alert.query}</p>
                        <p className="text-xs text-slate-500">
                          {alert.type !== 'All Types' ? alert.type : ''}{alert.level !== 'All Levels' ? ` \u00b7 ${alert.level}` : ''}{alert.salary !== 'Any Salary' ? ` \u00b7 ${alert.salary}` : ''}
                          {!alert.type || alert.type === 'All Types' ? 'All filters' : ''}
                        </p>
                      </div>
                      <button onClick={() => handleRemoveAlert(idx)} className="text-slate-500 hover:text-red-400 transition-colors">
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => setShowAlertModal(false)} className="w-full mt-4 py-2 rounded-xl text-sm border border-white/10 text-slate-400 hover:text-white transition-all">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
