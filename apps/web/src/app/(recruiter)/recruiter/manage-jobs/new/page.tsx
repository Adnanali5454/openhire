'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/page-header';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { api } from '@/lib/api';
import { X, Plus } from 'lucide-react';

const jobSchema = z.object({
  title: z.string().min(3, 'Title required'),
  department: z.string(),
  location: z.string(),
  locationType: z.enum(['onsite', 'remote', 'hybrid']),
  jobType: z.enum(['full-time', 'part-time', 'contract', 'internship']),
  experienceLevel: z.enum(['entry', 'mid', 'senior', 'lead']),
  salaryMin: z.preprocess((v) => (v === '' || Number.isNaN(v) ? undefined : Number(v)), z.number().optional()),
  salaryMax: z.preprocess((v) => (v === '' || Number.isNaN(v) ? undefined : Number(v)), z.number().optional()),
  description: z.string().min(10, 'Description required'),
  requirements: z.string().min(10, 'Requirements required'),
  responsibilities: z.string().min(10, 'Responsibilities required'),
  benefits: z.string().optional(),
});

type JobFormData = z.infer<typeof jobSchema>;

const inputClassName = "w-full rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none";
const inputStyle: React.CSSProperties = { backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' };
const selectClassName = inputClassName;
const selectStyle = inputStyle;
const labelClassName = "block text-xs font-medium text-slate-300 mb-1.5";
const textareaClassName = "w-full rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none resize-y";

export default function CreateJobPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [questions, setQuestions] = useState<Array<{ question: string; type: string }>>([]);
  const [questionInput, setQuestionInput] = useState('');

  const {
    register,
    handleSubmit,
    control,
    watch,
    trigger,
    formState: { errors },
  } = useForm<z.input<typeof jobSchema>, unknown, JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      locationType: 'hybrid',
      jobType: 'full-time',
      experienceLevel: 'mid',
    },
  });

  const formData = watch();

  const stepFields: Record<number, (keyof JobFormData)[]> = {
    1: ['title', 'department', 'location', 'locationType', 'jobType', 'experienceLevel', 'salaryMin', 'salaryMax'],
    2: ['description', 'responsibilities', 'benefits'],
    3: ['requirements'],
  };

  const handleNext = useCallback(async () => {
    const fields = stepFields[step];
    if (fields) {
      const valid = await trigger(fields);
      if (!valid) return;
    }
    setStep((s) => s + 1);
  }, [step, trigger]);

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const addQuestion = () => {
    if (questionInput.trim()) {
      setQuestions([...questions, { question: questionInput, type: 'text' }]);
      setQuestionInput('');
    }
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: JobFormData) => {
    try {
      setIsSubmitting(true);
      await api.post('/jobs', {
        ...data,
        skills,
        screeningQuestions: questions,
      });
      toast.success('Job posted successfully!');
      router.push('/recruiter/manage-jobs');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Failed to create job');
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { num: 1, title: 'Basic Info' },
    { num: 2, title: 'Description' },
    { num: 3, title: 'Requirements' },
    { num: 4, title: 'Preview' },
  ];

  return (
    <div className="p-4 md:p-8 space-y-8">
      <PageHeader title="Post a New Job" description="Step-by-step job posting" />

      {/* Progress Bar */}
      <div className="flex gap-4">
        {steps.map((s) => (
          <div key={s.num} className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm"
                style={
                  step >= s.num
                    ? { background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }
                    : { backgroundColor: '#262a31', color: '#64748b' }
                }
              >
                {s.num}
              </div>
              <span className={step >= s.num ? 'text-white' : 'text-slate-500'}>{s.title}</span>
            </div>
            {s.num < steps.length && (
              <div
                className="h-1 w-full rounded-full"
                style={{ backgroundColor: step > s.num ? '#00E5FF' : '#262a31' }}
              />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="rounded-2xl border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <div className="px-6 py-4 border-b border-white/5">
            <h3 className="text-lg font-semibold text-white">{steps[step - 1].title}</h3>
          </div>
          <div className="p-6 space-y-6">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-6">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClassName}>Experience Level *</label>
                    <select {...register('experienceLevel')} className={selectClassName} style={selectStyle}>
                      <option value="entry">Entry Level</option>
                      <option value="mid">Mid Level</option>
                      <option value="senior">Senior</option>
                      <option value="lead">Lead</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="salaryMin" className={labelClassName}>Salary Min (USD)</label>
                      <input id="salaryMin" {...register('salaryMin', { valueAsNumber: true })} className={inputClassName} style={inputStyle} type="number" />
                    </div>
                    <div>
                      <label htmlFor="salaryMax" className={labelClassName}>Salary Max (USD)</label>
                      <input id="salaryMax" {...register('salaryMax', { valueAsNumber: true })} className={inputClassName} style={inputStyle} type="number" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Description */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <label htmlFor="description" className={labelClassName}>Job Description *</label>
                  <textarea
                    id="description"
                    {...register('description')}
                    className={textareaClassName + ' h-32'}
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
            )}

            {/* Step 3: Requirements */}
            {step === 3 && (
              <div className="space-y-6">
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
                  <label className={labelClassName}>Required Skills</label>
                  <div className="flex gap-2 mt-1">
                    <input
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      placeholder="Add a skill and press Enter"
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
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
                  <div className="flex flex-wrap gap-2 mt-3">
                    {skills.map((skill) => (
                      <div
                        key={skill}
                        className="px-3 py-1 rounded-full flex items-center gap-2 text-sm"
                        style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}
                      >
                        {skill}
                        <button type="button" onClick={() => removeSkill(skill)} className="hover:text-red-400 transition">
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className={labelClassName}>Screening Questions</label>
                  <div className="flex gap-2 mt-1">
                    <input
                      value={questionInput}
                      onChange={(e) => setQuestionInput(e.target.value)}
                      placeholder="Add a screening question"
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addQuestion())}
                      className={inputClassName}
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={addQuestion}
                      className="rounded-xl px-3 py-2.5 text-sm font-medium transition"
                      style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                  <div className="space-y-2 mt-3">
                    {questions.map((q, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 rounded-xl"
                        style={{ backgroundColor: '#262a31' }}
                      >
                        <span className="text-sm text-slate-300">{q.question}</span>
                        <button type="button" onClick={() => removeQuestion(i)}>
                          <X size={16} className="text-slate-500 hover:text-red-400 transition" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Preview */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="p-6 rounded-xl space-y-4" style={{ backgroundColor: '#262a31' }}>
                  <h3 className="text-2xl font-bold text-white">{formData.title}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">Location Type</p>
                      <p className="font-medium text-slate-300">{formData.locationType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Job Type</p>
                      <p className="font-medium text-slate-300">{formData.jobType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Experience</p>
                      <p className="font-medium text-slate-300">{formData.experienceLevel}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Salary</p>
                      <p className="font-medium text-slate-300">
                        {formData.salaryMin || formData.salaryMax
                          ? `${formData.salaryMin ? `$${(Number(formData.salaryMin) / 1000).toFixed(0)}k` : '?'}${formData.salaryMax ? ` - $${(Number(formData.salaryMax) / 1000).toFixed(0)}k` : ''}`
                          : 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 text-white">Description Preview</h4>
                  <p className="text-slate-400 whitespace-pre-line text-sm line-clamp-4">{formData.description}</p>
                </div>

                {skills.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-white">Required Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-full text-sm"
                          style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 pt-6 border-t border-white/5">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="rounded-xl px-5 py-2.5 text-sm font-medium transition"
                  style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}
                >
                  Back
                </button>
              )}
              {step < 4 ? (
                <button
                  type="button"
                  className="ml-auto rounded-xl px-5 py-2.5 text-sm font-semibold transition-all"
                  style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
                  onClick={handleNext}
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  className="ml-auto rounded-xl px-5 py-2.5 text-sm font-semibold transition-all"
                  style={{ background: 'linear-gradient(135deg, #4ade80, #22c55e)', color: '#001f24' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? <LoadingSpinner /> : 'Publish Job'}
                </button>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
