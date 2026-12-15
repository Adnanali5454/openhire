'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/page-header';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { jobsApi } from '@/lib/api';
import { X, Plus, ArrowLeft, Loader2 } from 'lucide-react';

const jobSchema = z.object({
  title: z.string().min(3, 'Title required'),
  department: z.string().optional(),
  location: z.string().optional(),
  locationType: z.enum(['onsite', 'remote', 'hybrid']),
  jobType: z.enum(['full-time', 'part-time', 'contract', 'internship']),
  experienceLevel: z.enum(['entry', 'mid', 'senior', 'lead']),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  description: z.string().min(10, 'Description required'),
  requirements: z.string().min(10, 'Requirements required'),
  responsibilities: z.string().min(10, 'Responsibilities required'),
  benefits: z.string().optional(),
  status: z.enum(['draft', 'published', 'paused', 'closed']).optional(),
});

type JobFormData = z.infer<typeof jobSchema>;

const inputClassName = "w-full rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none";
const inputStyle: React.CSSProperties = { backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' };
const selectClassName = inputClassName;
const selectStyle = inputStyle;
const labelClassName = "block text-xs font-medium text-slate-300 mb-1.5";
const textareaClassName = "w-full rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none resize-y";

export default function EditJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params?.id as string;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [defaultsLoaded, setDefaultsLoaded] = useState(false);

  // Fetch existing job data
  const { data: jobData, isLoading: loadingJob, isError } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => jobsApi.getJobBySlug(jobId).then((r: any) => r.data?.data ?? r.data),
    enabled: !!jobId,
    retry: 1,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      locationType: 'hybrid',
      jobType: 'full-time',
      experienceLevel: 'mid',
    },
  });

  // Populate form once job data arrives
  useEffect(() => {
    if (jobData && !defaultsLoaded) {
      reset({
        title: jobData.title ?? '',
        department: jobData.department ?? '',
        location: jobData.location ?? '',
        locationType: jobData.locationType ?? jobData.workplaceType ?? 'hybrid',
        jobType: jobData.jobType ?? jobData.employmentType ?? 'full-time',
        experienceLevel: jobData.experienceLevel ?? 'mid',
        salaryMin: jobData.salaryMin ?? jobData.salary?.min ?? undefined,
        salaryMax: jobData.salaryMax ?? jobData.salary?.max ?? undefined,
        description: jobData.description ?? '',
        requirements: jobData.requirements ?? '',
        responsibilities: jobData.responsibilities ?? '',
        benefits: jobData.benefits ?? '',
        status: jobData.status ?? 'published',
      });

      // Populate skills
      const existingSkills: string[] = Array.isArray(jobData.skills)
        ? jobData.skills.map((s: any) => (typeof s === 'string' ? s : s.name ?? s.skill ?? String(s)))
        : [];
      setSkills(existingSkills);
      setDefaultsLoaded(true);
    }
  }, [jobData, defaultsLoaded, reset]);

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill: string) => setSkills(skills.filter(s => s !== skill));

  const onSubmit = async (data: JobFormData) => {
    try {
      setIsSubmitting(true);
      await jobsApi.updateJob(jobId, { ...data, skills });
      toast.success('Job updated successfully!');
      router.push('/recruiter/manage-jobs');
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error?.message ??
        error?.response?.data?.message ??
        'Failed to update job. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Loading state ─────────────────────────────────────────────────────────
  if (loadingJob) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={28} className="animate-spin text-[#00E5FF]" />
      </div>
    );
  }

  // ── Error state ───────────────────────────────────────────────────────────
  if (isError || !jobData) {
    return (
      <div className="p-4 md:p-8 space-y-4">
        <PageHeader title="Edit Job" description="Job not found or you don't have access." />
        <button
          onClick={() => router.push('/recruiter/manage-jobs')}
          className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition"
          style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}
        >
          <ArrowLeft size={16} />
          Back to Manage Jobs
        </button>
      </div>
    );
  }

  // ── Form ──────────────────────────────────────────────────────────────────
  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push('/recruiter/manage-jobs')}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
        >
          <ArrowLeft size={16} />
        </button>
        <PageHeader
          title={`Edit: ${jobData.title ?? 'Job'}`}
          description="Update job details — changes save immediately upon submit"
        />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="rounded-2xl border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <div className="px-6 py-4 border-b border-white/5">
            <h3 className="text-lg font-semibold text-white">Basic Information</h3>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <label htmlFor="title" className={labelClassName}>Job Title *</label>
              <input id="title" {...register('title')} className={inputClassName} style={inputStyle} placeholder="e.g. Senior Software Engineer" />
              {errors.title && <p className="text-sm text-red-400 mt-1">{errors.title.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="department" className={labelClassName}>Department</label>
                <input id="department" {...register('department')} className={inputClassName} style={inputStyle} placeholder="Engineering" />
              </div>
              <div>
                <label htmlFor="location" className={labelClassName}>Location</label>
                <input id="location" {...register('location')} className={inputClassName} style={inputStyle} placeholder="New York, NY" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClassName}>Work Location *</label>
                <select {...register('locationType')} className={selectClassName} style={selectStyle}>
                  <option value="onsite">On-site</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
              <div>
                <label className={labelClassName}>Job Type *</label>
                <select {...register('jobType')} className={selectClassName} style={selectStyle}>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </div>
              <div>
                <label className={labelClassName}>Experience Level *</label>
                <select {...register('experienceLevel')} className={selectClassName} style={selectStyle}>
                  <option value="entry">Entry Level</option>
                  <option value="mid">Mid Level</option>
                  <option value="senior">Senior</option>
                  <option value="lead">Lead</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="salaryMin" className={labelClassName}>Salary Min (USD)</label>
                <input id="salaryMin" {...register('salaryMin', { valueAsNumber: true })} className={inputClassName} style={inputStyle} type="number" placeholder="60000" />
              </div>
              <div>
                <label htmlFor="salaryMax" className={labelClassName}>Salary Max (USD)</label>
                <input id="salaryMax" {...register('salaryMax', { valueAsNumber: true })} className={inputClassName} style={inputStyle} type="number" placeholder="120000" />
              </div>
            </div>

            <div>
              <label className={labelClassName}>Job Status</label>
              <select {...register('status')} className={selectClassName} style={selectStyle}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="paused">Paused</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="rounded-2xl border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <div className="px-6 py-4 border-b border-white/5">
            <h3 className="text-lg font-semibold text-white">Job Content</h3>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <label htmlFor="description" className={labelClassName}>Job Description *</label>
              <textarea
                id="description"
                {...register('description')}
                className={textareaClassName + ' h-40'}
                style={inputStyle}
                placeholder="Full job description..."
              />
              {errors.description && <p className="text-sm text-red-400 mt-1">{errors.description.message}</p>}
            </div>

            <div>
              <label htmlFor="responsibilities" className={labelClassName}>Responsibilities *</label>
              <textarea
                id="responsibilities"
                {...register('responsibilities')}
                className={textareaClassName + ' h-32'}
                style={inputStyle}
                placeholder="Key responsibilities..."
              />
              {errors.responsibilities && <p className="text-sm text-red-400 mt-1">{errors.responsibilities.message}</p>}
            </div>

            <div>
              <label htmlFor="requirements" className={labelClassName}>Requirements *</label>
              <textarea
                id="requirements"
                {...register('requirements')}
                className={textareaClassName + ' h-32'}
                style={inputStyle}
                placeholder="Required skills and qualifications..."
              />
              {errors.requirements && <p className="text-sm text-red-400 mt-1">{errors.requirements.message}</p>}
            </div>

            <div>
              <label htmlFor="benefits" className={labelClassName}>Benefits & Perks</label>
              <textarea
                id="benefits"
                {...register('benefits')}
                className={textareaClassName + ' h-24'}
                style={inputStyle}
                placeholder="What benefits do you offer?"
              />
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="rounded-2xl border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <div className="px-6 py-4 border-b border-white/5">
            <h3 className="text-lg font-semibold text-white">Required Skills</h3>
          </div>
          <div className="p-6">
            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                placeholder="Add a skill and press Enter"
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                className={inputClassName}
                style={inputStyle}
              />
              <button
                type="button"
                onClick={addSkill}
                className="rounded-xl px-3 py-2.5 text-sm font-medium transition"
                style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}
              >
                <Plus size={18} />
              </button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {skills.map(skill => (
                  <div
                    key={skill}
                    className="px-3 py-1 rounded-full flex items-center gap-2 text-sm"
                    style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}
                  >
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="hover:text-red-400 transition-colors">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-4 pb-8">
          <button
            type="button"
            onClick={() => router.push('/recruiter/manage-jobs')}
            className="rounded-xl px-5 py-2.5 text-sm font-medium transition"
            style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold transition-all"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2"><Loader2 size={16} className="animate-spin" />Saving...</span>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
