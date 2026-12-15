'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { coursesApi } from '@/lib/api';
import { Award, Download, CheckCircle2, Clock } from 'lucide-react';

const COLORS = [
  { color: '#00E5FF', gradient: 'from-cyan-500/20 to-blue-500/10' },
  { color: '#d1bcff', gradient: 'from-purple-500/20 to-pink-500/10' },
  { color: '#6ee7b7', gradient: 'from-emerald-500/20 to-teal-500/10' },
  { color: '#fb923c', gradient: 'from-orange-500/20 to-red-500/10' },
];

function fmtDate(d?: string) {
  if (!d) return '';
  try { return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' }); }
  catch { return ''; }
}

export default function CertificatesPage() {
  const { user } = useAuth();
  const awardee = user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || 'Your Name' : 'Your Name';

  const { data, isLoading } = useQuery({
    queryKey: ['my-course-progress'],
    queryFn: () => coursesApi.getMyProgress().then((r: any) => {
      const d = r.data?.data ?? r.data ?? [];
      return Array.isArray(d) ? d : [];
    }).catch(() => []),
    staleTime: 60_000,
  });
  const records: any[] = data ?? [];

  const certificates = records.filter((r) => r.progress >= 100 || r.status === 'completed' || r.completedAt);
  const upcoming = records.filter((r) => !(r.progress >= 100 || r.status === 'completed' || r.completedAt));

  const handlePrint = () => window.print();

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold font-headline text-white">Certificates</h2>
          <p className="text-slate-400 mt-1 font-label">Verified credentials earned by completing OpenHire courses.</p>
        </div>
        {certificates.length > 0 && (
          <button onClick={handlePrint} className="text-sm px-4 py-2 rounded-xl font-bold" style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}>Download All</button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <p className="text-2xl font-bold text-white">{isLoading ? '—' : certificates.length}</p>
          <p className="text-xs text-slate-500 mt-1">Earned</p>
        </div>
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <p className="text-2xl font-bold text-white">{isLoading ? '—' : upcoming.length}</p>
          <p className="text-xs text-slate-500 mt-1">In Progress</p>
        </div>
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <p className="text-2xl font-bold text-white">{isLoading ? '—' : records.length}</p>
          <p className="text-xs text-slate-500 mt-1">Total Enrollments</p>
        </div>
      </div>

      {/* Earned certificates */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="rounded-2xl h-48 border border-white/5 animate-pulse" style={{ backgroundColor: '#1c2026' }} />)}
        </div>
      ) : certificates.length === 0 ? (
        <div className="rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: '#1c2026' }}>
          <Award size={28} className="mx-auto mb-3 text-slate-500" />
          <p className="text-slate-400">No certificates yet.</p>
          <p className="text-xs text-slate-500 mt-1">Complete a course to earn your first verified certificate.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">
          {certificates.map((rec, i) => {
            const c = COLORS[i % COLORS.length];
            const title = rec.course?.title ?? 'Course';
            const credentialId = `RCRT-${String(rec.id).slice(-8).toUpperCase()}`;
            return (
              <div key={rec.id} className={`rounded-2xl p-6 border border-white/10 bg-gradient-to-br ${c.gradient}`} style={{ backgroundColor: '#1c2026' }}>
                <div className="flex items-center justify-between mb-4">
                  <Award size={28} style={{ color: c.color }} />
                  <CheckCircle2 size={18} className="text-green-400" />
                </div>
                <h3 className="font-bold text-white">{title}</h3>
                <p className="text-xs text-slate-400 mt-1">Awarded to {awardee}</p>
                <p className="text-xs text-slate-500 mt-3">{fmtDate(rec.completedAt) || 'Completed'}</p>
                <p className="text-[10px] text-slate-600 mt-1 font-mono">{credentialId}</p>
                <button onClick={handlePrint} className="mt-4 w-full text-xs py-2 rounded-lg font-label flex items-center justify-center gap-1.5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: c.color }}>
                  <Download size={12} /> Download PDF
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* In progress */}
      {upcoming.length > 0 && (
        <div>
          <h3 className="font-headline font-semibold text-white mb-4">In Progress</h3>
          <div className="space-y-3">
            {upcoming.map((rec) => (
              <div key={rec.id} className="rounded-2xl p-4 border border-white/5 flex items-center gap-4" style={{ backgroundColor: '#1c2026' }}>
                <Clock size={18} className="text-slate-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{rec.course?.title ?? 'Course'}</p>
                  <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#0a0e14' }}>
                    <div className="h-full rounded-full" style={{ width: `${rec.progress ?? 0}%`, backgroundColor: '#00E5FF' }} />
                  </div>
                </div>
                <span className="text-xs text-slate-400 flex-shrink-0">{rec.progress ?? 0}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
