'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Send, Calendar, Tag, Zap, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { analyticsApi, interviewsApi, offersApi, jobsApi } from '@/lib/api';
import OnboardingChecklist from '@/components/dashboard/onboarding-checklist';

function StatSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="h-3 w-24 rounded mb-4" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      <div className="h-8 w-12 rounded mb-2" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      <div className="h-2.5 w-20 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
    </div>
  );
}

function JobCardSkeleton() {
  return (
    <div className="rounded-2xl p-4 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="flex gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-40 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="h-2.5 w-28 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
      </div>
      <div className="flex gap-2">
        <div className="h-6 w-16 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="h-6 w-12 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
    </div>
  );
}

const GRADIENTS = [
  'from-blue-500 to-blue-700',
  'from-purple-500 to-purple-800',
  'from-green-500 to-emerald-700',
  'from-orange-400 to-red-500',
  'from-teal-400 to-cyan-600',
  'from-indigo-500 to-indigo-800',
];

function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

function formatInterviewDate(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((d.getTime() - now.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff < 7) return `In ${diff} days`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.firstName ?? (user as any)?.email?.split('@')[0] ?? 'there';

  const { data: analytics, isLoading: loadingAnalytics, isError: errorAnalytics } = useQuery({
    queryKey: ['analytics', 'job-seeker'],
    queryFn: () => analyticsApi.getJobSeekerDashboard().then((r: any) => r.data?.data ?? r.data),
    staleTime: 60_000,
  });

  const { data: interviewsData, isLoading: loadingInterviews, isError: errorInterviews } = useQuery({
    queryKey: ['interviews', 'upcoming-dashboard'],
    queryFn: () => interviewsApi.getInterviews({ status: 'SCHEDULED', limit: 2 }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.interviews ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const { data: offersData, isLoading: loadingOffers, isError: errorOffers } = useQuery({
    queryKey: ['offers', 'dashboard'],
    queryFn: () => offersApi.getOffers({ status: 'SENT', limit: 5 }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.offers ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const { data: jobsData, isLoading: loadingJobs, isError: errorJobs } = useQuery({
    queryKey: ['jobs', 'dashboard-recent'],
    queryFn: () => jobsApi.getJobs({ limit: 3, status: 'PUBLISHED' }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.jobs ?? d?.items ?? []);
    }),
    staleTime: 120_000,
  });

  const totalApplications = analytics?.totalApplications ?? 0;
  const appsByStatus = analytics?.applicationsByStatus ?? {};
  const interviewCount = appsByStatus['INTERVIEW_SCHEDULED'] ?? 0;
  const offerCount = Array.isArray(offersData) ? offersData.length : 0;

  // Profile completeness (derived from user data)
  const profileFields = [
    user?.firstName,
    user?.lastName,
    user?.email,
    (user as any)?.profile?.headline,
    (user as any)?.profile?.bio,
    (user as any)?.profile?.location,
  ];
  const filledFields = profileFields.filter(Boolean).length;
  const profileCompleteness = Math.round((filledFields / profileFields.length) * 100);

  const upcomingInterviews: any[] = Array.isArray(interviewsData) ? interviewsData : [];
  const recentJobs: any[] = Array.isArray(jobsData) ? jobsData : [];

  return (
    <div className="p-4 md:p-8">
      {/* Greeting */}
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>
          Good {getTimeOfDay()}, {firstName} 👋
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Your career intelligence dashboard
          {totalApplications > 0 && (
            <> · <span style={{ color: 'var(--primary)' }}>{totalApplications} total applications</span></>
          )}
        </p>
      </div>

      {/* Onboarding Checklist */}
      <OnboardingChecklist />

      {/* Error banner */}
      {(errorAnalytics || errorInterviews || errorOffers || errorJobs) && (
        <div className="rounded-xl p-3 mb-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20">
          Some data couldn&apos;t be loaded. Please refresh.
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
        {loadingAnalytics ? (
          <><StatSkeleton /><StatSkeleton /><StatSkeleton /><StatSkeleton /></>
        ) : (
          <>
            <Link href="/applications">
              <div
                className="rounded-2xl p-5 cursor-pointer border border-white/5 hover:border-[#00E5FF]/30 transition-colors glow-cyan"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-slate-400 text-xs font-label uppercase tracking-wider">Applications</span>
                  <Send size={20} style={{ color: 'var(--primary)' }} />
                </div>
                <p className="text-3xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>
                  {totalApplications}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {appsByStatus['APPLIED'] ?? 0} pending response
                </p>
              </div>
            </Link>

            <Link href="/interviews">
              <div
                className="rounded-2xl p-5 cursor-pointer border border-white/5 hover:border-purple-500/30 transition-colors"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-slate-400 text-xs font-label uppercase tracking-wider">Interviews</span>
                  <Calendar size={20} style={{ color: 'var(--secondary)' }} />
                </div>
                <p className="text-3xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>
                  {interviewCount}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {upcomingInterviews.length} upcoming
                </p>
              </div>
            </Link>

            <Link href="/offers">
              <div
                className="rounded-2xl p-5 cursor-pointer border border-white/5 hover:border-green-500/30 transition-colors"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-slate-400 text-xs font-label uppercase tracking-wider">Offers</span>
                  <Tag size={20} className="text-green-400" />
                </div>
                <p className="text-3xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>
                  {loadingOffers ? '…' : offerCount}
                </p>
                <p className="text-xs text-green-400 mt-1">
                  {offerCount > 0 ? 'Action required' : 'None pending'}
                </p>
              </div>
            </Link>

            <Link href="/profile">
              <div
                className="rounded-2xl p-5 cursor-pointer border border-white/5 hover:border-[#00E5FF]/30 transition-colors"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-slate-400 text-xs font-label uppercase tracking-wider">OpenHire Score</span>
                  <Zap size={20} style={{ color: 'var(--primary)' }} />
                </div>
                <p className="text-3xl font-bold font-headline" style={{ color: 'var(--primary)' }}>
                  {profileCompleteness}%
                </p>
                <p className="text-xs text-slate-400 mt-1">Profile completeness</p>
              </div>
            </Link>
          </>
        )}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Jobs */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Latest Job Openings</h3>
            <Link href="/discover" className="text-xs hover:underline" style={{ color: 'var(--primary)' }}>
              See all →
            </Link>
          </div>
          <div className="space-y-3">
            {loadingJobs ? (
              <><JobCardSkeleton /><JobCardSkeleton /><JobCardSkeleton /></>
            ) : recentJobs.length === 0 ? (
              <div
                className="rounded-2xl p-6 border border-white/5 text-center"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <AlertCircle size={28} className="mx-auto mb-3 text-slate-500" />
                <p className="text-sm text-slate-400">No job listings yet.</p>
                <Link href="/discover" className="text-xs mt-2 inline-block hover:underline" style={{ color: 'var(--primary)' }}>
                  Browse all jobs →
                </Link>
              </div>
            ) : (
              recentJobs.map((job: any, idx: number) => {
                const company = job.company?.name ?? 'Company';
                const initial = company[0]?.toUpperCase() ?? 'C';
                const gradient = GRADIENTS[idx % GRADIENTS.length];
                return (
                  <div
                    key={job.id}
                    className="rounded-2xl p-4 border border-white/5 hover:border-[#00E5FF]/20 transition-colors"
                    style={{ backgroundColor: 'var(--surface-container)' }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-sm`}>
                          {initial}
                        </div>
                        <div>
                          <p className="font-semibold text-sm font-headline" style={{ color: 'var(--on-surface)' }}>
                            {job.title}
                          </p>
                          <p className="text-xs text-slate-400">
                            {company}{job.location ? ` · ${job.location}` : ''}{job.isRemote ? ' · Remote' : ''}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      {job.employmentType && (
                        <span className="text-xs px-2 py-1 rounded-full text-slate-300" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                          {job.employmentType.replace(/_/g, ' ')}
                        </span>
                      )}
                      {job.salaryMin && job.salaryMax && (
                        <span className="text-xs px-2 py-1 rounded-full text-slate-300" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                          ${(job.salaryMin / 1000).toFixed(0)}k–${(job.salaryMax / 1000).toFixed(0)}k
                        </span>
                      )}
                      {job.experienceLevel && (
                        <span className="text-xs px-2 py-1 rounded-full text-slate-300" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                          {job.experienceLevel}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Link
                        href={`/jobs/${job.slug ?? job.id}`}
                        className="flex-1 py-2 text-xs rounded-lg text-center transition-colors font-label text-slate-300 hover:opacity-80"
                        style={{ backgroundColor: 'var(--surface-container-high)' }}
                      >
                        View Details
                      </Link>
                      <Link
                        href={`/jobs/${job.slug ?? job.id}`}
                        className="flex-1 py-2 text-xs bg-gradient-to-r from-[#00E5FF] to-[#00b2cc] text-[#001f24] font-bold rounded-lg font-label text-center"
                      >
                        Quick Apply
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right column widgets */}
        <div className="space-y-4">
          {/* Upcoming Interviews */}
          <div
            className="rounded-2xl p-4 border border-white/5"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Upcoming Interviews</h3>
              <Link href="/interviews" className="text-xs" style={{ color: 'var(--primary)' }}>All →</Link>
            </div>
            {loadingInterviews ? (
              <div className="space-y-2">
                {[1, 2].map(i => (
                  <div key={i} className="h-16 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                ))}
              </div>
            ) : upcomingInterviews.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-xs text-slate-400">No upcoming interviews</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingInterviews.map((interview: any) => (
                  <div
                    key={interview.id}
                    className="p-3 rounded-xl cursor-pointer transition-colors"
                    style={{ backgroundColor: 'var(--surface-container-high)' }}
                  >
                    <p className="text-xs font-semibold" style={{ color: 'var(--on-surface)' }}>
                      {interview.application?.job?.company?.name ?? 'Company'} · {interview.application?.job?.title ?? 'Interview'}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {formatInterviewDate(interview.scheduledAt)} · {interview.duration ?? 60} min
                    </p>
                    <div className="flex gap-2 mt-2">
                      <span className="text-xs px-2 py-0.5 rounded-full font-label" style={{ color: 'var(--primary)', backgroundColor: 'rgba(0,229,255,0.1)' }}>
                        {interview.type ?? 'Interview'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Application Pipeline Stats */}
          <div
            className="rounded-2xl p-4 border border-white/5"
            style={{ backgroundColor: 'var(--surface-container)' }}
          >
            <h3 className="text-sm font-semibold font-headline mb-3" style={{ color: 'var(--on-surface)' }}>Application Pipeline</h3>
            {loadingAnalytics ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-4 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {[
                  { label: 'Applied', key: 'APPLIED', color: '#94a3b8' },
                  { label: 'Under Review', key: 'UNDER_REVIEW', color: '#f59e0b' },
                  { label: 'Interview', key: 'INTERVIEW_SCHEDULED', color: '#00E5FF' },
                  { label: 'Offer', key: 'OFFER_EXTENDED', color: '#10b981' },
                  { label: 'Rejected', key: 'REJECTED', color: '#ef4444' },
                ].map(({ label, key, color }) => (
                  <div key={key} className="flex justify-between text-xs">
                    <span className="text-slate-400">{label}</span>
                    <span className="font-semibold" style={{ color }}>{appsByStatus[key] ?? 0}</span>
                  </div>
                ))}
              </div>
            )}
            <Link
              href="/applications"
              className="block w-full mt-3 text-xs py-2 rounded-lg font-label transition-colors text-slate-300 text-center hover:opacity-80"
              style={{ backgroundColor: 'var(--surface-container-high)' }}
            >
              View Full Tracker →
            </Link>
          </div>

          {/* Response Rate */}
          {!loadingAnalytics && totalApplications > 0 && (
            <div
              className="rounded-2xl p-4 border border-white/5"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <h3 className="text-sm font-semibold font-headline mb-3" style={{ color: 'var(--on-surface)' }}>Response Rate</h3>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold font-headline" style={{ color: 'var(--primary)' }}>
                  {analytics?.responseRate ?? 0}%
                </p>
                <p className="text-xs text-slate-400 text-right">
                  Based on {totalApplications} applications
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
