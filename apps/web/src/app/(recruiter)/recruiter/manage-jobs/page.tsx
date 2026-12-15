'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader } from '@/components/common/page-header';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { EmptyState } from '@/components/common/empty-state';
import { toast } from 'sonner';
import {
  Briefcase,
  Eye,
  Edit,
  Copy,
  Pause,
  Play,
  Trash2,
  Users,
  Loader2,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

function safeDistanceToNow(dateStr: string | null | undefined, fallback = 'Unknown'): string {
  if (!dateStr) return fallback;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return fallback;
  return formatDistanceToNow(d, { addSuffix: true });
}

interface Job {
  id: string;
  slug: string;
  title: string;
  status: 'draft' | 'published' | 'paused' | 'closed';
  applicationCount: number;
  viewCount: number;
  createdAt: string;
}

export default function RecruiterJobsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data: jobs = [], isLoading, refetch } = useQuery<Job[]>({
    queryKey: ['recruiter-jobs', statusFilter],
    queryFn: async () => {
      const params = statusFilter === 'all' ? {} : { status: statusFilter };
      const response = await api.get<{ data: Job[] | { items: Job[] } }>('/jobs/my-jobs', { params });
      const d = (response.data as any)?.data;
      return Array.isArray(d) ? d : (d?.items ?? d?.jobs ?? []);
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: (jobId: string) => api.post(`/jobs/${jobId}/duplicate`),
    onSuccess: () => {
      toast.success('Job duplicated successfully');
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Failed to duplicate job');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (jobId: string) => api.delete(`/jobs/${jobId}`),
    onSuccess: () => {
      toast.success('Job deleted successfully');
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Failed to delete job');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ jobId, currentStatus }: { jobId: string; currentStatus: string }) => {
      if (currentStatus === 'published') {
        return api.post(`/jobs/${jobId}/pause`);
      } else if (currentStatus === 'draft' || currentStatus === 'paused') {
        return api.post(`/jobs/${jobId}/publish`);
      }
      return api.post(`/jobs/${jobId}/publish`);
    },
    onSuccess: () => {
      toast.success('Job status updated');
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Failed to update job');
    },
  });

  const getStatusBadgeStyle = (status: string): React.CSSProperties => {
    const styles: Record<string, React.CSSProperties> = {
      published: { backgroundColor: 'rgba(74,222,128,0.1)', color: '#4ade80' },
      draft: { backgroundColor: 'rgba(148,163,184,0.1)', color: '#94a3b8' },
      paused: { backgroundColor: 'rgba(250,204,21,0.1)', color: '#facc15' },
      closed: { backgroundColor: 'rgba(248,113,113,0.1)', color: '#f87171' },
    };
    return styles[status] || styles.draft;
  };

  const statusTabs = [
    { label: 'All', value: 'all' },
    { label: 'Published', value: 'published' },
    { label: 'Draft', value: 'draft' },
    { label: 'Paused', value: 'paused' },
    { label: 'Closed', value: 'closed' },
  ];

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <PageHeader title="My Jobs" description="Manage your job postings" />
        <Link href="/recruiter/manage-jobs/new">
          <button
            className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
          >
            <Briefcase size={18} />
            Post New Job
          </button>
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex gap-2 border-b border-white/5">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition ${
              statusFilter === tab.value
                ? 'text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
            style={statusFilter === tab.value ? { borderBottomColor: '#00E5FF', color: '#00E5FF' } : {}}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Jobs Table */}
      {isLoading ? (
        <LoadingSpinner />
      ) : jobs && jobs.length > 0 ? (
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ backgroundColor: '#1c2026' }}>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left py-3 font-semibold text-slate-300">Title</th>
                    <th className="text-left py-3 font-semibold text-slate-300">Status</th>
                    <th className="text-center py-3 font-semibold text-slate-300">Applications</th>
                    <th className="text-center py-3 font-semibold text-slate-300">Views</th>
                    <th className="text-left py-3 font-semibold text-slate-300">Posted</th>
                    <th className="text-right py-3 font-semibold text-slate-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id} className="border-b border-white/5 transition-colors" style={{ backgroundColor: 'transparent' }} onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#262a31')} onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
                      <td className="py-3 font-medium">
                        <Link href={`/recruiter/manage-jobs/${job.id}`} className="hover:underline" style={{ color: '#00E5FF' }}>
                          {job.title}
                        </Link>
                      </td>
                      <td className="py-3">
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize"
                          style={getStatusBadgeStyle(job.status)}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="py-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-slate-400">
                          <Users size={16} />
                          {job.applicationCount}
                        </div>
                      </td>
                      <td className="py-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-slate-400">
                          <Eye size={16} />
                          {job.viewCount}
                        </div>
                      </td>
                      <td className="py-3 text-slate-400">
                        {safeDistanceToNow(job.createdAt, 'Recently')}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/recruiter/pipeline?job=${job.id}`}>
                            <button className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition" title="View Applicants">
                              <Users size={16} />
                            </button>
                          </Link>
                          <Link href={`/recruiter/manage-jobs/${job.id}/edit`}>
                            <button className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition" title="Edit">
                              <Edit size={16} />
                            </button>
                          </Link>
                          <button
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#00E5FF] hover:bg-white/5 transition"
                            onClick={() => duplicateMutation.mutate(job.id)}
                            disabled={duplicateMutation.isPending}
                            title="Duplicate"
                          >
                            {duplicateMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Copy size={16} />}
                          </button>
                          <button
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/5 transition"
                            onClick={() => { if (window.confirm('Are you sure you want to delete this job? This action cannot be undone.')) deleteMutation.mutate(job.id); }}
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                          <button
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
                            onClick={() => toggleMutation.mutate({ jobId: job.id, currentStatus: job.status })}
                            title={job.status === 'published' ? 'Pause' : 'Publish'}
                          >
                            {job.status === 'published' ? <Pause size={16} /> : <Play size={16} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No jobs found"
          description="Post your first job to start receiving applications"
        />
      )}
    </div>
  );
}
