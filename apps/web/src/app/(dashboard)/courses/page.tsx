'use client';

import React, { useState } from 'react';
import { Flame, Star, AlertCircle, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

const COURSE_COLORS = [
  { bgFrom: 'rgba(0,229,255,0.2)', bgTo: 'rgba(112,0,255,0.2)', btnBg: 'var(--primary)', btnText: '#001f24', iconColor: 'var(--primary)' },
  { bgFrom: 'rgba(209,188,255,0.2)', bgTo: 'rgba(112,0,255,0.2)', btnBg: 'var(--secondary)', btnText: '#001f24', iconColor: 'var(--secondary)' },
  { bgFrom: 'rgba(16,185,129,0.2)', bgTo: 'rgba(5,150,105,0.2)', btnBg: '#10b981', btnText: 'white', iconColor: '#10b981' },
  { bgFrom: 'rgba(245,158,11,0.2)', bgTo: 'rgba(234,88,12,0.2)', btnBg: '#f59e0b', btnText: '#001f24', iconColor: '#f59e0b' },
];

const COURSE_ICONS = ['📊', '🧠', '📈', '⚙️'];

function CourseSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="h-24" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      <div className="p-4 space-y-2">
        <div className="h-3 w-3/4 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="h-2.5 w-full rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="h-8 w-full rounded-lg mt-3" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
    </div>
  );
}

export default function CoursesPage() {
  const queryClient = useQueryClient();
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  const enrollMutation = useMutation({
    mutationFn: (courseId: string) => api.put(`/content/courses/${courseId}/progress`, { progress: 0, status: 'enrolled' }),
    onSuccess: () => {
      toast.success('Enrolled successfully!');
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setEnrollingId(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Failed to enroll. Please try again.');
      setEnrollingId(null);
    },
  });

  const { data: gamificationData } = useQuery({
    queryKey: ['gamification'],
    queryFn: () => api.get('/analytics/job-seeker').then((r: any) => r.data?.data ?? r.data).catch(() => null),
    staleTime: 300_000,
    retry: false,
  });

  const { data: coursesData, isLoading: coursesLoading, isError: coursesError } = useQuery({
    queryKey: ['courses'],
    queryFn: () => api.get('/content/courses').then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.courses ?? d?.items ?? []);
    }),
    staleTime: 300_000,
    retry: 1,
  });

  const streak = gamificationData?.streak ?? gamificationData?.currentStreak ?? null;
  const xp = gamificationData?.xp ?? gamificationData?.totalXp ?? null;

  const courses: any[] = Array.isArray(coursesData) ? coursesData : [];

  // Derive learning path from courses data instead of a duplicate API call
  const learningPath: any[] = React.useMemo(() => {
    if (courses.length === 0) return [];
    const enrolled = courses.filter((c: any) => c.enrolled || c.progress > 0 || c.status === 'active');
    return (enrolled.length > 0 ? enrolled : courses.slice(0, 4)).map((c: any) => ({
      id: c.id,
      title: c.title ?? c.name,
      progress: c.progress ?? (c.completedAt ? 100 : 0),
      status: c.completedAt ? 'completed' : c.progress > 0 ? 'active' : 'locked',
      completedAt: c.completedAt,
    }));
  }, [courses]);
  const pathLoading = coursesLoading;

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>SkillUp Growth Center</h2>
          <p className="text-slate-400 text-sm mt-1">Personalized learning paths powered by OpenHire AI</p>
        </div>
        {(streak !== null || xp !== null) && (
          <div className="flex items-center gap-3 flex-shrink-0">
            {streak !== null && (
              <div
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/5"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <Flame size={18} className="text-yellow-400" />
                <span className="text-sm font-bold font-headline" style={{ color: 'var(--on-surface)' }}>{streak} day streak</span>
              </div>
            )}
            {xp !== null && (
              <div
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/5"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <Star size={18} style={{ color: 'var(--primary)' }} />
                <span className="text-sm font-bold font-headline" style={{ color: 'var(--on-surface)' }}>{xp.toLocaleString()} XP</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Skill gap + learning path */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6">
        {/* Skill gap radar (decorative SVG — visual only) */}
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
          <h3 className="text-sm font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Skill Gap Analysis</h3>
          <div className="relative w-full aspect-square max-w-xs mx-auto flex items-center justify-center">
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <polygon points="100,15 175,60 175,140 100,185 25,140 25,60" fill="none" stroke="#3b494c" strokeWidth="1" />
              <polygon points="100,30 160,65 160,130 100,165 40,130 40,65" fill="none" stroke="#3b494c" strokeWidth="1" />
              <polygon points="100,45 145,70 145,120 100,145 55,120 55,70" fill="none" stroke="#3b494c" strokeWidth="1" />
              <polygon points="100,25 155,58 155,125 100,158 45,125 45,58" fill="rgba(0,229,255,0.15)" stroke="#00E5FF" strokeWidth="1.5" />
              <text x="100" y="10" textAnchor="middle" fill="#849396" fontSize="9">Strategy</text>
              <text x="182" y="64" textAnchor="start" fill="#849396" fontSize="9">Data</text>
              <text x="182" y="144" textAnchor="start" fill="#849396" fontSize="9">Tech</text>
              <text x="100" y="198" textAnchor="middle" fill="#849396" fontSize="9">Leadership</text>
              <text x="18" y="144" textAnchor="end" fill="#849396" fontSize="9">UX</text>
              <text x="18" y="64" textAnchor="end" fill="#849396" fontSize="9">GTM</text>
            </svg>
          </div>
        </div>

        {/* Learning path */}
        <div className="md:col-span-2 rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Your Learning Path</h3>
            <button
              className="text-xs font-label hover:underline transition-colors"
              style={{ color: 'var(--primary)' }}
              onClick={() => {
                const el = document.getElementById('course-catalog');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                toast.success('Enroll in courses below to customize your learning path.');
              }}
            >Customize →</button>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            OpenHire-curated path to{' '}
            <span style={{ color: 'var(--primary)' }}>Senior PM → Director</span> in 6–8 months
          </p>

          {pathLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                  <div className="flex-1 space-y-1">
                    <div className="h-2.5 w-1/2 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                    <div className="h-1 rounded-full animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : learningPath.length === 0 ? (
            <p className="text-sm text-slate-500 italic">No learning path configured yet. Enroll in a course to get started.</p>
          ) : (
            <div className="space-y-3">
              {learningPath.map((step: any, idx: number) => {
                const status = step.status ?? (step.completedAt ? 'completed' : step.progress > 0 ? 'active' : 'locked');
                const progress = step.progress ?? (status === 'completed' ? 100 : 0);
                const color = status === 'completed' ? '#10b981' : status === 'active' ? 'var(--primary)' : '#475569';
                return (
                  <div key={step.id ?? idx} className="flex items-center gap-4">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 text-xs font-bold"
                      style={
                        status === 'completed'
                          ? { backgroundColor: 'rgba(16,185,129,0.2)', borderColor: '#10b981', color: '#10b981' }
                          : status === 'active'
                          ? { backgroundColor: 'rgba(0,229,255,0.2)', borderColor: '#00E5FF', color: '#00E5FF' }
                          : { backgroundColor: 'var(--surface-container-high)', borderColor: '#475569', color: '#475569' }
                      }
                    >
                      {status === 'completed' ? '✓' : idx + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold" style={{ color: status === 'locked' ? '#475569' : 'var(--on-surface)' }}>
                          {step.title ?? step.name ?? `Step ${idx + 1}`}
                        </p>
                        <span className="text-xs" style={{ color }}>
                          {status === 'completed' ? 'Completed' : status === 'active' ? `In Progress · ${progress}%` : 'Locked'}
                        </span>
                      </div>
                      <div className="h-1 rounded-full mt-1.5" style={{ backgroundColor: 'var(--surface-container-high)' }}>
                        {progress > 0 && (
                          <div className="h-full rounded-full" style={{ width: `${progress}%`, backgroundColor: color }} />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Course catalog */}
      <h3 id="course-catalog" className="font-semibold font-headline mb-4" style={{ color: 'var(--on-surface)' }}>Recommended Courses</h3>

      {coursesError && (
        <div className="rounded-2xl p-4 border border-red-500/20 mb-4 flex items-center gap-3" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-400">Failed to load courses. Please try refreshing.</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {coursesLoading
          ? Array.from({ length: 4 }).map((_, i) => <CourseSkeleton key={i} />)
          : courses.length === 0 && !coursesError
          ? (
            <div className="col-span-4 rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
              <AlertCircle size={28} className="mx-auto mb-3 text-slate-500" />
              <p className="text-slate-400 text-sm">No courses available right now. Check back soon.</p>
            </div>
          )
          : courses.map((course: any, idx: number) => {
            const colors = COURSE_COLORS[idx % COURSE_COLORS.length];
            const icon = course.icon ?? course.emoji ?? COURSE_ICONS[idx % COURSE_ICONS.length];
            const title = course.title ?? course.name ?? 'Course';
            const desc = course.description ?? course.subtitle ?? '';
            const rating = course.rating ?? course.averageRating ?? null;
            const enrolledCount = course.enrolledCount ?? course.enrolled ?? course.enrollmentCount ?? null;
            const enrolled = course.enrolledByUser ?? course.isEnrolled ?? false;

            return (
              <div
                key={course.id ?? idx}
                className="rounded-2xl overflow-hidden border border-white/5"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div
                  className="h-24 flex items-center justify-center text-4xl"
                  style={{ background: `linear-gradient(135deg, ${colors.bgFrom}, ${colors.bgTo})` }}
                >
                  {icon}
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold font-headline mb-1" style={{ color: 'var(--on-surface)' }}>{title}</p>
                  {desc && <p className="text-xs text-slate-400 mb-3">{desc}</p>}
                  <div className="flex items-center justify-between mb-3">
                    {rating !== null && (
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-400 text-xs">★★★★★</span>
                        <span className="text-xs text-slate-400">{typeof rating === 'number' ? rating.toFixed(1) : rating}</span>
                      </div>
                    )}
                    {enrolledCount !== null && (
                      <span className="text-xs text-slate-400">{enrolledCount.toLocaleString()} enrolled</span>
                    )}
                  </div>
                  <button
                    className="w-full py-2 font-bold text-xs rounded-lg font-label hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: colors.btnBg, color: colors.btnText }}
                    onClick={() => { setEnrollingId(course.id); enrollMutation.mutate(course.id); }}
                    disabled={enrolled || enrollingId === course.id}
                  >
                    {enrollingId === course.id ? <Loader2 size={14} className="animate-spin mx-auto" /> : enrolled ? 'Enrolled ✓' : 'Enroll Now'}
                  </button>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
