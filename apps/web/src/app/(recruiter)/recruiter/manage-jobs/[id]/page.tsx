'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Edit, Users, MapPin, Briefcase, Clock, DollarSign, Globe, Building2, AlertCircle, Loader2, Play, Pause, X } from 'lucide-react';
import { toast } from 'sonner';
import { jobsApi, applicationsApi } from '@/lib/api';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function badge(text: string, color: string, bg: string) {
  return (
    <span className="px-3 py-1 rounded-full text-xs font-label" style={{ backgroundColor: bg, color }}>
      {text}
    </span>
  );
}

const STATUS_STYLE: Record<string, { color: string; bg: string }> = {
  published: { color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  active:    { color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  draft:     { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  closed:    { color: '#94a3b8', bg: 'rgba(148,163,184,0.12)' },
  paused:    { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
};

function capitalize(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
}

function formatSalary(min?: number | null, max?: number | null) {
  if (!min && !max) return null;
  const fmt = (n: number) => `$${n.toLocaleString()}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-5 mb-4" style={{ backgroundColor: 'var(--surface-container)' }}>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 font-headline">{title}</h3>
      {children}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: job, isLoading, isError } = useQuery({
    queryKey: ['job', id],
    queryFn: () => jobsApi.getJobBySlug(id).then((r: any) => r.data?.data ?? r.data),
    enabled: !!id,
    retry: 1,
  });

  const { data: applicantsData } = useQuery({
    queryKey: ['job-applicants', id],
    queryFn: () => jobsApi.getApplicants(id, { limit: 5 }).then((r: any) => {
      const d = r.data?.data;
      return { list: Array.isArray(d) ? d : (d?.applicants ?? d?.items ?? []), total: r.data?.total ?? (Array.isArray(d) ? d.length : 0) };
    }),
    enabled: !!id,
    retry: 1,
  });

  const publishMutation = useMutation({
    mutationFn: () => jobsApi.publishJob(id),
    onSuccess: () => { toast.success('Job published'); queryClient.invalidateQueries({ queryKey: ['job', id] }); },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? 'Failed to publish'),
  });

  const pauseMutation = useMutation({
    mutationFn: () => jobsApi.pauseJob(id),
    onSuccess: () => { toast.success('Job paused'); queryClient.invalidateQueries({ queryKey: ['job', id] }); },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? 'Failed to pause'),
  });

  const closeMutation = useMutation({
    mutationFn: () => jobsApi.closeJob(id),
    onSuccess: () => { toast.success('Job closed'); queryClient.invalidateQueries({ queryKey: ['job', id] }); },
    onError: (e: any) => toast.error(e?.response?.data?.error?.message ?? 'Failed to close'),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--primary)' }} />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center">
        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-slate-500" />
        <h2 className="text-lg font-bold mb-2" style={{ color: 'var(--on-surface)' }}>Job not found</h2>
        <p className="text-sm text-slate-400 mb-6">This job posting is unavailable or you don't have access.</p>
        <button onClick={() => router.back()} className="px-5 py-2.5 rounded-xl text-sm font-label"
          style={{ backgroundColor: 'var(--primary)', color: 'var(--on-primary)' }}>Go Back</button>
      </div>
    );
  }

  const status = (job.status ?? 'draft').toLowerCase();
  const statusStyle = STATUS_STYLE[status] ?? { color: '#94a3b8', bg: 'rgba(148,163,184,0.12)' };
  const salary = formatSalary(job.salaryMin, job.salaryMax);
  const applicantCount = applicantsData?.total ?? job.applicationCount ?? job._count?.applications ?? 0;
  const recentApplicants: any[] = applicantsData?.list ?? [];

  const isPending = publishMutation.isPending || pauseMutation.isPending || closeMutation.isPending;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Back */}
      <button onClick={() => router.push('/recruiter/manage-jobs')}
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-6 font-label">
        <ArrowLeft className="w-4 h-4" /> Back to Manage Jobs
      </button>

      {/* Hero */}
      <div className="rounded-2xl p-6 mb-4" style={{ backgroundColor: 'var(--surface-container)' }}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>{job.title}</h1>
              {badge(capitalize(status), statusStyle.color, statusStyle.bg)}
            </div>
            {job.company?.name && (
              <p className="text-sm text-slate-400 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />{job.company.name}
              </p>
            )}
          </div>
          <Link href={`/recruiter/manage-jobs/${id}/edit`}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-label shrink-0 hover:opacity-90 transition-opacity"
            style={{ backgroundColor: 'var(--primary)', color: 'var(--on-primary)' }}>
            <Edit className="w-4 h-4" /> Edit
          </Link>
        </div>

        {/* Meta chips */}
        <div className="flex flex-wrap gap-2 mb-5">
          {job.location && (
            <span className="flex items-center gap-1.5 text-xs text-slate-400 px-3 py-1.5 rounded-full"
              style={{ backgroundColor: 'var(--surface-container-high)' }}>
              <MapPin className="w-3.5 h-3.5" />{job.location}
            </span>
          )}
          {job.locationType && (
            <span className="flex items-center gap-1.5 text-xs text-slate-400 px-3 py-1.5 rounded-full"
              style={{ backgroundColor: 'var(--surface-container-high)' }}>
              <Globe className="w-3.5 h-3.5" />{capitalize(job.locationType)}
            </span>
          )}
          {job.jobType && (
            <span className="flex items-center gap-1.5 text-xs text-slate-400 px-3 py-1.5 rounded-full"
              style={{ backgroundColor: 'var(--surface-container-high)' }}>
              <Briefcase className="w-3.5 h-3.5" />{job.jobType.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
            </span>
          )}
          {job.experienceLevel && (
            <span className="flex items-center gap-1.5 text-xs text-slate-400 px-3 py-1.5 rounded-full"
              style={{ backgroundColor: 'var(--surface-container-high)' }}>
              <Clock className="w-3.5 h-3.5" />{capitalize(job.experienceLevel)} level
            </span>
          )}
          {salary && (
            <span className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium"
              style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: '#10b981' }}>
              <DollarSign className="w-3.5 h-3.5" />{salary}
            </span>
          )}
        </div>

        {/* Quick actions */}
        <div className="flex flex-wrap gap-2">
          {status === 'draft' && (
            <button disabled={isPending} onClick={() => publishMutation.mutate()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-label transition-opacity hover:opacity-80 disabled:opacity-50"
              style={{ backgroundColor: 'rgba(16,185,129,0.15)', color: '#10b981' }}>
              <Play className="w-4 h-4" /> Publish
            </button>
          )}
          {(status === 'published' || status === 'active') && (
            <button disabled={isPending} onClick={() => pauseMutation.mutate()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-label transition-opacity hover:opacity-80 disabled:opacity-50"
              style={{ backgroundColor: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>
              <Pause className="w-4 h-4" /> Pause
            </button>
          )}
          {status !== 'closed' && (
            <button disabled={isPending} onClick={() => closeMutation.mutate()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-label transition-opacity hover:opacity-80 disabled:opacity-50"
              style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
              <X className="w-4 h-4" /> Close
            </button>
          )}
          <Link href={`/recruiter/pipeline?job=${id}`}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-label transition-opacity hover:opacity-80"
            style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}>
            <Users className="w-4 h-4" /> View Pipeline ({applicantCount})
          </Link>
        </div>
      </div>

      {/* Description */}
      {job.description && (
        <Section title="Description">
          <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--on-surface-variant)' }}>
            {job.description}
          </p>
        </Section>
      )}

      {/* Requirements */}
      {job.requirements && (
        <Section title="Requirements">
          <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--on-surface-variant)' }}>
            {job.requirements}
          </p>
        </Section>
      )}

      {/* Responsibilities */}
      {job.responsibilities && (
        <Section title="Responsibilities">
          <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--on-surface-variant)' }}>
            {job.responsibilities}
          </p>
        </Section>
      )}

      {/* Skills */}
      {job.skills && job.skills.length > 0 && (
        <Section title="Required Skills">
          <div className="flex flex-wrap gap-2">
            {job.skills.map((skill: string) => (
              <span key={skill} className="px-3 py-1 rounded-full text-xs font-label"
                style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}>
                {skill}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Benefits */}
      {job.benefits && (
        <Section title="Benefits">
          <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--on-surface-variant)' }}>
            {job.benefits}
          </p>
        </Section>
      )}

      {/* Recent Applicants */}
      {recentApplicants.length > 0 && (
        <Section title={`Recent Applicants (${applicantCount})`}>
          <div className="space-y-2 mb-3">
            {recentApplicants.slice(0, 5).map((app: any) => {
              const profile = app.user?.profile ?? app.profile ?? {};
              const name = profile.firstName
                ? `${profile.firstName} ${profile.lastName ?? ''}`.trim()
                : app.user?.email ?? 'Applicant';
              const initials = name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
              return (
                <div key={app.id} className="flex items-center gap-3 p-2.5 rounded-xl"
                  style={{ backgroundColor: 'var(--surface-container-high)' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{ background: 'linear-gradient(135deg,#00E5FF,#00c8e0)', color: '#001f24' }}>
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--on-surface)' }}>{name}</p>
                    {profile.headline && <p className="text-xs text-slate-500 truncate">{profile.headline}</p>}
                  </div>
                  <span className="text-xs text-slate-500 shrink-0">
                    {new Date(app.appliedAt ?? app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              );
            })}
          </div>
          <Link href={`/recruiter/pipeline?job=${id}`}
            className="text-xs font-label transition-colors hover:opacity-80"
            style={{ color: 'var(--primary)' }}>
            View all applicants in Pipeline →
          </Link>
        </Section>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {[
          { label: 'Total Views', value: job.viewCount ?? '—' },
          { label: 'Total Applicants', value: applicantCount },
          { label: 'Posted', value: job.createdAt ? new Date(job.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—' },
          { label: 'Department', value: job.department ?? '—' },
        ].map(stat => (
          <div key={stat.label} className="rounded-2xl p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
            <p className="text-xs text-slate-400 mb-1 font-label">{stat.label}</p>
            <p className="text-lg font-bold font-headline" style={{ color: 'var(--on-surface)' }}>{String(stat.value)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
