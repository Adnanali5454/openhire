'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Bookmark, AlertCircle, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '@/lib/api';
import { toast } from 'sonner';

const GRADIENTS = [
  'from-blue-500 to-blue-700',
  'from-purple-500 to-purple-800',
  'from-red-500 to-pink-600',
  'from-orange-400 to-red-500',
  'from-indigo-500 to-indigo-800',
  'from-teal-400 to-cyan-600',
  'from-green-500 to-emerald-700',
];

function JobCardSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="space-y-2">
            <div className="h-3 w-36 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
            <div className="h-2.5 w-24 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          </div>
        </div>
      </div>
      <div className="flex gap-2 mb-3">
        <div className="h-6 w-20 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="h-6 w-16 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
      <div className="h-8 w-full rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
    </div>
  );
}

export default function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [jobType, setJobType] = useState('');
  const [level, setLevel] = useState('');
  const [page, setPage] = useState(1);
  const limit = 12;

  const queryClient = useQueryClient();

  // Debounce search input — fire query 400ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['jobs', 'discover', { debouncedSearch, jobType, level, page }],
    queryFn: () => jobsApi.getJobs({
      limit,
      page,
      search: debouncedSearch || undefined,
      employmentType: jobType || undefined,
      experienceLevel: level || undefined,
      status: 'PUBLISHED',
    }).then((r: any) => {
      const d = r.data?.data;
      if (Array.isArray(d)) return { jobs: d, total: d.length, pages: 1 };
      return {
        jobs: d?.jobs ?? d?.items ?? [],
        total: d?.total ?? 0,
        pages: d?.pages ?? d?.totalPages ?? 1,
      };
    }),
    staleTime: 60_000,
  });

  const jobs: any[] = data?.jobs ?? [];
  const totalJobs = data?.total ?? 0;
  const totalPages = data?.pages ?? 1;

  const saveJobMutation = useMutation({
    mutationFn: (jobId: string) => jobsApi.saveJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', 'saved'] });
      toast.success('Job saved');
    },
    onError: () => toast.error('Failed to save job'),
  });

  const unsaveJobMutation = useMutation({
    mutationFn: (jobId: string) => jobsApi.unsaveJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', 'saved'] });
      toast.success('Job removed from saved');
    },
    onError: () => toast.error('Failed to remove saved job'),
  });

  const { data: savedJobsData } = useQuery({
    queryKey: ['jobs', 'saved'],
    queryFn: () => jobsApi.getSavedJobs().then((r: any) => {
      const d = r.data?.data;
      const list = Array.isArray(d) ? d : (d?.jobs ?? d?.items ?? []);
      return new Set<string>(list.map((j: any) => (j.jobId ?? j.id) as string));
    }),
    staleTime: 60_000,
  });
  const savedJobIds: Set<string> = savedJobsData ?? new Set();

  const toggleSave = (jobId: string) => {
    if (savedJobIds.has(jobId)) {
      unsaveJobMutation.mutate(jobId);
    } else {
      saveJobMutation.mutate(jobId);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setJobType('');
    setLevel('');
    setPage(1);
  };

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Job Discovery</h2>
          <p className="text-slate-400 text-sm mt-1">
            {isLoading ? 'Loading opportunities…' : (
              <><span style={{ color: 'var(--primary)' }}>{totalJobs} jobs</span> available</>
            )}
          </p>
        </div>
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="rounded-2xl p-4 mb-6 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-white/5 rounded-xl py-2.5 pl-9 pr-4 text-sm outline-none font-label placeholder-slate-500 transition-colors focus:border-[#00E5FF]/40"
              style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
              placeholder="Job title, company, keyword..."
            />
          </div>
          <select
            value={jobType}
            onChange={(e) => { setJobType(e.target.value); setPage(1); }}
            className="border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-label text-slate-300"
            style={{ backgroundColor: 'var(--surface-container-high)' }}
          >
            <option value="">All Types</option>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERNSHIP">Internship</option>
          </select>
          <select
            value={level}
            onChange={(e) => { setLevel(e.target.value); setPage(1); }}
            className="border border-white/5 rounded-xl px-4 py-2.5 text-sm outline-none font-label text-slate-300"
            style={{ backgroundColor: 'var(--surface-container-high)' }}
          >
            <option value="">All Levels</option>
            <option value="ENTRY">Entry</option>
            <option value="MID">Mid-level</option>
            <option value="SENIOR">Senior</option>
            <option value="LEAD">Lead</option>
            <option value="MANAGER">Manager</option>
            <option value="DIRECTOR">Director</option>
            <option value="VP">VP/C-Suite</option>
          </select>
          <button type="submit" className="px-5 py-2.5 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90">
            Search
          </button>
          <button type="button" onClick={clearFilters} className="px-4 py-2.5 text-slate-400 text-sm hover:text-white transition-colors">
            Clear
          </button>
        </div>
      </form>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-400">
          {isLoading ? (
            <Loader2 size={16} className="animate-spin inline mr-1" />
          ) : (
            <><span className="font-semibold" style={{ color: 'var(--on-surface)' }}>{totalJobs}</span> roles found</>
          )}
        </p>
      </div>

      {/* Error state */}
      {isError && (
        <div className="rounded-2xl p-6 border border-red-500/20 mb-6 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={28} className="mx-auto mb-3 text-red-400" />
          <p className="text-sm text-red-400">Failed to load jobs. Please try again.</p>
        </div>
      )}

      {/* Job Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)
        ) : jobs.length === 0 && !isError ? (
          <div className="col-span-2 rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
            <AlertCircle size={32} className="mx-auto mb-3 text-slate-500" />
            <p className="text-slate-400">No jobs match your search. Try adjusting your filters.</p>
            <button onClick={clearFilters} className="mt-3 text-sm hover:underline" style={{ color: 'var(--primary)' }}>
              Clear filters
            </button>
          </div>
        ) : (
          jobs.map((job: any, idx: number) => {
            const company = job.company?.name ?? 'Company';
            const initial = company[0]?.toUpperCase() ?? 'C';
            const gradient = GRADIENTS[idx % GRADIENTS.length];
            const isSaved = savedJobIds.has(job.id);
            const slug = job.slug ?? job.id;

            return (
              <div
                key={job.id}
                className="rounded-2xl p-5 border border-white/5 hover:border-[#00E5FF]/20 transition-all hover:-translate-y-0.5 cursor-pointer group"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold`}>
                      {initial}
                    </div>
                    <div>
                      <p className="font-semibold font-headline text-sm" style={{ color: 'var(--on-surface)' }}>{job.title}</p>
                      <p className="text-xs text-slate-400">
                        {company}{job.location ? ` · ${job.location}` : ''}{job.isRemote ? ' · Remote' : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleSave(job.id); }}
                    className="transition-colors p-1"
                    style={{ color: isSaved ? 'var(--primary)' : '#475569' }}
                    aria-label="Save job"
                  >
                    <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  {job.location && (
                    <span className="text-xs text-slate-300 px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                      {job.location}
                    </span>
                  )}
                  {job.employmentType && (
                    <span className="text-xs text-slate-300 px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                      {job.employmentType.replace(/_/g, ' ')}
                    </span>
                  )}
                  {job.salaryMin && job.salaryMax && (
                    <span className="text-xs text-slate-300 px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                      ${(job.salaryMin / 1000).toFixed(0)}k–${(job.salaryMax / 1000).toFixed(0)}k
                    </span>
                  )}
                </div>

                {job.description && (
                  <p className="text-xs text-slate-400 mb-4 line-clamp-2">{job.description}</p>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {new Date(job.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <div className="flex gap-2 md:opacity-0 md:group-hover:opacity-100 transition-all">
                    <Link
                      href={`/jobs/${slug}`}
                      className="px-3 py-1.5 text-xs rounded-lg font-label text-slate-300"
                      style={{ backgroundColor: 'var(--surface-container-high)' }}
                    >
                      Details
                    </Link>
                    <Link
                      href={`/jobs/${slug}`}
                      className="px-4 py-1.5 bg-[#00E5FF] text-[#001f24] font-bold rounded-lg text-xs font-label"
                    >
                      Apply
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="w-8 h-8 rounded-lg text-slate-400 text-sm transition-colors disabled:opacity-30"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            ‹
          </button>
          {(() => {
            const start = Math.max(1, page - 2);
            const end = Math.min(totalPages, start + 4);
            const adjustedStart = Math.max(1, end - 4);
            return Array.from({ length: end - adjustedStart + 1 }, (_, i) => {
              const pageNum = adjustedStart + i;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className="w-8 h-8 rounded-lg text-sm font-label transition-colors"
                  style={{
                    backgroundColor: page === pageNum ? 'var(--primary)' : 'var(--surface-container)',
                    color: page === pageNum ? '#001f24' : '#94a3b8',
                    fontWeight: page === pageNum ? 'bold' : 'normal',
                  }}
                >
                  {pageNum}
                </button>
              );
            });
          })()}
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="w-8 h-8 rounded-lg text-slate-400 text-sm transition-colors disabled:opacity-30"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
