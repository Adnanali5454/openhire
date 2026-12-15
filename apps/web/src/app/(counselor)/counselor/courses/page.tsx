'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Search, BookOpen, Clock, Play, CheckCircle2, Loader2 } from 'lucide-react';

const COLORS = ['#00E5FF', '#d1bcff', '#6ee7b7', '#fb923c', '#fcd34d', '#a78bfa'];

function lessonCount(modules: any): number {
  if (!Array.isArray(modules)) return 0;
  return modules.reduce((sum, m) => sum + (Array.isArray(m?.lessons) ? m.lessons.length : 0), 0);
}

export default function CounselorCoursesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All Levels');

  const { data: coursesData, isLoading } = useQuery({
    queryKey: ['counselor-courses'],
    queryFn: () => api.get('/content/courses').then((r: any) => {
      const d = r.data?.data ?? r.data ?? [];
      return Array.isArray(d) ? d : (d?.courses ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });
  const courses: any[] = coursesData ?? [];

  const enrollMutation = useMutation({
    mutationFn: (courseId: string) => api.put(`/content/courses/${courseId}/progress`, { progress: 0, status: 'enrolled' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['counselor-courses'] });
      toast.success('Enrolled successfully!');
    },
    onError: () => toast.error('Could not enroll. Please try again.'),
  });

  const isEnrolled = (c: any) =>
    c.enrolled === true || (Array.isArray(c.enrollments) && c.enrollments.length > 0) ||
    c.userProgress != null || c.progress != null;

  const categories = ['All', ...Array.from(new Set(courses.map((c) => c.category).filter(Boolean)))];
  const levels = ['All Levels', ...Array.from(new Set(courses.map((c) => c.level).filter(Boolean)))];

  const filtered = courses.filter((c) => {
    const matchesSearch = (c.title ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || c.category === category;
    const matchesLevel = level === 'All Levels' || c.level === level;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      <div className="mb-6">
        <h2 className="text-2xl md:text-3xl font-bold font-headline text-white">Professional Development</h2>
        <p className="text-slate-400 mt-1 font-label">Courses to sharpen your coaching and career-advisory skills.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses…"
            className="w-full text-sm rounded-xl py-2.5 pl-9 pr-4 outline-none font-label"
            style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)', color: '#dfe2eb' }}
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="text-sm rounded-xl py-2.5 px-4 outline-none font-label" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)', color: '#dfe2eb' }}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="text-sm rounded-xl py-2.5 px-4 outline-none font-label" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)', color: '#dfe2eb' }}>
          {levels.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="rounded-2xl h-56 border border-white/5 animate-pulse" style={{ backgroundColor: '#1c2026' }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: '#1c2026' }}>
          <BookOpen size={28} className="mx-auto mb-3 text-slate-500" />
          <p className="text-slate-400">No courses available yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((course, i) => {
            const color = COLORS[i % COLORS.length];
            const enrolled = isEnrolled(course);
            const lessons = lessonCount(course.modules);
            return (
              <div key={course.id} className="rounded-2xl p-6 border border-white/5 flex flex-col" style={{ backgroundColor: '#1c2026' }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}1a` }}>
                    <BookOpen size={18} style={{ color }} />
                  </div>
                  {course.level && <span className="text-xs px-2 py-0.5 rounded-full text-slate-400" style={{ backgroundColor: '#262a31' }}>{course.level}</span>}
                </div>
                <h3 className="font-bold text-white text-sm mb-1">{course.title}</h3>
                <p className="text-xs text-slate-400 mb-4 line-clamp-2 flex-1">{course.description ?? 'Course'}</p>
                <div className="flex items-center gap-3 text-xs text-slate-500 mb-4">
                  {course.duration && <span className="flex items-center gap-1"><Clock size={11} /> {course.duration}</span>}
                  {lessons > 0 && <span className="flex items-center gap-1"><Play size={11} /> {lessons} lessons</span>}
                  {course.isFree && <span style={{ color: '#6ee7b7' }}>Free</span>}
                </div>
                <button
                  onClick={() => !enrolled && enrollMutation.mutate(course.id)}
                  disabled={enrolled || enrollMutation.isPending}
                  className="w-full text-sm py-2.5 rounded-xl font-bold transition-opacity hover:opacity-90 disabled:opacity-70 flex items-center justify-center gap-2"
                  style={enrolled
                    ? { backgroundColor: '#262a31', color: '#6ee7b7' }
                    : { background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
                >
                  {enrollMutation.isPending && enrollMutation.variables === course.id
                    ? <><Loader2 size={14} className="animate-spin" /> Enrolling…</>
                    : enrolled ? <><CheckCircle2 size={14} /> Enrolled</> : 'Enroll Now'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
