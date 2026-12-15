'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, CheckCircle2, Circle, User, Briefcase, GraduationCap, Wrench, FileText, Settings } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { profileApi, resumesApi } from '@/lib/api';

const DISMISS_KEY = 'openhire-onboarding-dismissed';

interface ChecklistItem {
  label: string;
  done: boolean;
  href: string;
  icon: React.ReactNode;
}

export default function OnboardingChecklist() {
  const [dismissed, setDismissed] = useState(true); // default hidden until we check

  useEffect(() => {
    setDismissed(localStorage.getItem(DISMISS_KEY) === 'true');
  }, []);

  const { data: profileData, isLoading: loadingProfile } = useQuery({
    queryKey: ['profile'],
    queryFn: () => profileApi.getProfile().then((r: any) => r.data?.data ?? r.data),
    staleTime: 60_000,
  });

  const { data: experienceData } = useQuery({
    queryKey: ['profile', 'work-experiences'],
    queryFn: () => profileApi.getWorkExperiences().then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.workExperiences ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const { data: educationData } = useQuery({
    queryKey: ['profile', 'education'],
    queryFn: () => profileApi.getEducation().then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.education ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const { data: skillsData } = useQuery({
    queryKey: ['profile', 'skills'],
    queryFn: () => profileApi.getSkills().then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.skills ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const { data: resumesData } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumesApi.getResumes().then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.resumes ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const { data: preferencesData } = useQuery({
    queryKey: ['profile', 'job-preferences'],
    queryFn: () => profileApi.getJobPreferences().then((r: any) => r.data?.data ?? r.data).catch(() => null),
    staleTime: 60_000,
  });

  if (dismissed || loadingProfile) return null;

  const profile: any = profileData ?? {};
  const experiences: any[] = Array.isArray(experienceData) ? experienceData : [];
  const education: any[] = Array.isArray(educationData) ? educationData : [];
  const skills: any[] = Array.isArray(skillsData) ? skillsData : [];
  const resumes: any[] = Array.isArray(resumesData) ? resumesData : [];
  const preferences: any = preferencesData;

  const items: ChecklistItem[] = [
    {
      label: 'Profile basics (name, headline)',
      done: !!(profile.firstName || profile.user?.firstName),
      href: '/profile',
      icon: <User size={14} />,
    },
    {
      label: 'Add work experience',
      done: experiences.length > 0,
      href: '/profile',
      icon: <Briefcase size={14} />,
    },
    {
      label: 'Add education',
      done: education.length > 0,
      href: '/profile',
      icon: <GraduationCap size={14} />,
    },
    {
      label: 'Add skills',
      done: skills.length > 0,
      href: '/profile',
      icon: <Wrench size={14} />,
    },
    {
      label: 'Create a resume',
      done: resumes.length > 0,
      href: '/resume',
      icon: <FileText size={14} />,
    },
    {
      label: 'Set job preferences',
      done: !!(preferences && (preferences.desiredTitles?.length > 0 || preferences.industries?.length > 0)),
      href: '/profile',
      icon: <Settings size={14} />,
    },
  ];

  const completedCount = items.filter((i) => i.done).length;
  const progress = Math.round((completedCount / items.length) * 100);

  // If everything is complete, don't show
  if (completedCount === items.length) return null;

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, 'true');
    setDismissed(true);
  };

  return (
    <div
      className="rounded-2xl p-5 border border-[#00E5FF]/20 mb-6"
      style={{ backgroundColor: 'var(--surface-container)' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>
            Complete Your Profile
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {completedCount} of {items.length} steps done - finish your profile to stand out to recruiters
          </p>
        </div>
        <button
          onClick={handleDismiss}
          className="text-slate-500 hover:text-slate-300 transition-colors p-1"
          aria-label="Dismiss onboarding checklist"
        >
          <X size={16} />
        </button>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 rounded-full mb-4" style={{ backgroundColor: 'var(--surface-container-high)' }}>
        <div
          className="h-2 rounded-full transition-all duration-500"
          style={{
            width: `${progress}%`,
            backgroundColor: progress >= 80 ? '#10b981' : progress >= 50 ? '#f59e0b' : '#00E5FF',
          }}
        />
      </div>

      {/* Checklist items */}
      <div className="space-y-2">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 p-2.5 rounded-xl transition-colors hover:border-[#00E5FF]/20 border border-transparent"
            style={{ backgroundColor: item.done ? 'transparent' : 'var(--surface-container-high)' }}
          >
            {item.done ? (
              <CheckCircle2 size={16} className="text-green-400 flex-shrink-0" />
            ) : (
              <Circle size={16} className="text-slate-500 flex-shrink-0" />
            )}
            <span
              className="flex items-center gap-2 text-xs flex-1"
              style={{ color: item.done ? '#64748b' : 'var(--on-surface)' }}
            >
              <span className={item.done ? 'text-slate-600' : 'text-slate-400'}>{item.icon}</span>
              <span className={item.done ? 'line-through' : ''}>{item.label}</span>
            </span>
            {!item.done && (
              <span className="text-[10px] font-label" style={{ color: 'var(--primary)' }}>
                Add
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
