'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { api, aiApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { EmptyState } from '@/components/common/empty-state';
import { toast } from 'sonner';
import {
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  Heart,
  Share2,
  Users,
  GraduationCap,
  CheckCircle,
  Star,
  Building2,
  Brain,
  X,
  Copy,
  Check,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import JobCard from '@/components/jobs/job-card';

/** Safely format a date string — returns fallback if value is missing or invalid */
function safeDistanceToNow(dateStr: string | null | undefined, fallback = 'Unknown'): string {
  if (!dateStr) return fallback;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return fallback;
  return formatDistanceToNow(d, { addSuffix: true });
}

/** Format raw enum values into human-readable labels */
function formatEnum(value: string | null | undefined, fallback = 'Not specified'): string {
  if (!value) return fallback;
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

interface Job {
  id: string;
  slug: string;
  title: string;
  description: string;
  requirements: string;
  responsibilities: string;
  benefits: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType: string;
  locationType: string;
  experienceLevel: string;
  deadline?: string;
  screeningQuestions?: Array<{
    id: string;
    question: string;
    type: 'text' | 'multiple_choice' | 'yes_no';
    options?: string[];
  }>;
  savedByUser?: boolean;
  createdAt: string;
  company: {
    id: string;
    name: string;
    slug: string;
    logo?: string;
    industry?: string;
    website?: string;
    size?: string;
    rating?: number;
  };
}

interface JobMatch {
  score: number;
  skills: Array<{ skill: string; percentage: number }>;
  missing_skills: string[];
}

export default function JobDetailPage({ params }: { params: { slug: string } }) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [isSaved, setIsSaved] = useState(false);
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [savedInitialized, setSavedInitialized] = useState(false);
  const [coverLetterModal, setCoverLetterModal] = useState(false);
  const [coverLetterText, setCoverLetterText] = useState('');
  const [coverLetterCopied, setCoverLetterCopied] = useState(false);

  const coverLetterMutation = useMutation({
    mutationFn: (jobId: string) => aiApi.generateCoverLetter(jobId),
    onSuccess: (response: any) => {
      const result = response.data?.data ?? response.data;
      setCoverLetterText(result.coverLetter ?? result.content ?? result.text ?? '');
      setCoverLetterModal(true);
    },
    onError: () => toast.error('Failed to generate cover letter.'),
  });

  // Fetch job details — backend wraps payloads in { success, data }
  const { data: job, isLoading: jobLoading, error: jobError } = useQuery<Job>({
    queryKey: ['job', params.slug],
    queryFn: async () => {
      const response = await api.get<any>(`/jobs/${params.slug}`);
      return (response.data?.data ?? response.data) as Job;
    },
  });

  // Fetch AI match score if user is logged in (POST /ai/job-match — uses the authed profile)
  const { data: matchScore } = useQuery<JobMatch | null>({
    queryKey: ['job-match', params.slug, user?.id],
    queryFn: async () => {
      if (!user?.id || !job?.id) return null;
      const response = await api.post<any>('/ai/job-match', { jobId: job.id });
      return (response.data?.data ?? response.data) as JobMatch;
    },
    enabled: isAuthenticated && !!job?.id,
    retry: false,
  });

  // Initialize isSaved from job data once loaded
  React.useEffect(() => {
    if (job?.savedByUser && !savedInitialized) {
      setIsSaved(true);
      setSavedInitialized(true);
    } else if (job && !savedInitialized) {
      setSavedInitialized(true);
    }
  }, [job, savedInitialized]);

  // Fetch similar jobs — uses correct /jobs/:slug/similar endpoint
  const { data: similarJobs } = useQuery({
    queryKey: ['similar-jobs', params.slug],
    queryFn: async () => {
      const response = await api.get<Job[]>(`/jobs/${params.slug}/similar`, { params: { limit: 3 } });
      const raw = (response.data as any)?.data ?? response.data;
      return Array.isArray(raw) ? raw : [];
    },
    enabled: !!job?.id,
  });

  const handleApply = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to apply');
      router.push('/sign-in');
      return;
    }
    setIsApplyOpen(true);
  };

  const handleSaveJob = async () => {
    if (!isAuthenticated) {
      router.push('/sign-in');
      return;
    }
    try {
      if (isSaved) {
        await api.delete(`/jobs/${job?.id}/save`);
        setIsSaved(false);
        toast.success('Job removed from saved');
      } else {
        await api.post(`/jobs/${job?.id}/save`);
        setIsSaved(true);
        toast.success('Job saved successfully');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Failed to save job');
    }
  };

  if (jobLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (jobError || !job) {
    return <EmptyState title="Job not found" description="The job you're looking for doesn't exist." />;
  }

  const salaryRange =
    job.salaryMin && job.salaryMax
      ? `$${(job.salaryMin / 1000).toFixed(0)}k - $${(job.salaryMax / 1000).toFixed(0)}k`
      : 'Competitive';

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#10141a' }}>
      {/* Header Section */}
      <div style={{ backgroundColor: '#1c2026', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1">
              {/* Company Info */}
              <div className="flex items-center gap-4 mb-4">
                {job.company?.logo && (
                  <img src={job.company?.logo} alt={job.company?.name} className="w-16 h-16 rounded-lg" />
                )}
                <div>
                  <h3 className="font-semibold text-lg">{job.company?.name}</h3>
                  {job.company?.industry && (
                    <p className="text-sm text-slate-400">{job.company?.industry}</p>
                  )}
                </div>
              </div>

              {/* Job Title */}
              <h1 className="text-4xl font-bold mb-4">{job.title}</h1>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="flex items-center gap-1">
                  <MapPin size={14} />
                  {formatEnum(job.locationType)}
                </Badge>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Briefcase size={14} />
                  {formatEnum(job.jobType)}
                </Badge>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <DollarSign size={14} />
                  {salaryRange}
                </Badge>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Calendar size={14} />
                  Posted {safeDistanceToNow(job.createdAt, 'Recently')}
                </Badge>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 min-w-fit">
              <Button
                onClick={handleApply}
                className="hover:opacity-90 h-11 px-8"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
                size="lg"
              >
                Apply Now
              </Button>
              {isAuthenticated && (
                <Button
                  onClick={() => job?.id && coverLetterMutation.mutate(job.id)}
                  disabled={coverLetterMutation.isPending}
                  variant="outline"
                  className="h-11 gap-2"
                >
                  {coverLetterMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Brain size={16} />}
                  Cover Letter
                </Button>
              )}
              <Button
                onClick={handleSaveJob}
                variant={isSaved ? 'default' : 'outline'}
                className="h-11"
              >
                <Heart
                  size={18}
                  className={isSaved ? 'fill-current' : ''}
                />
              </Button>
              <Button
                variant="outline"
                className="h-11"
                onClick={async () => {
                  const url = window.location.href;
                  if (navigator.share) {
                    try { await navigator.share({ title: job.title, url }); } catch {}
                  } else {
                    await navigator.clipboard.writeText(url);
                    toast.success('Link copied to clipboard');
                  }
                }}
              >
                <Share2 size={18} />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Job Details */}
          <div className="col-span-1 lg:col-span-2 space-y-6">
            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Job Description</CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                <p className="text-slate-300 whitespace-pre-line">{job.description}</p>
              </CardContent>
            </Card>

            {/* Responsibilities */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Responsibilities</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 whitespace-pre-line">{job.responsibilities}</p>
              </CardContent>
            </Card>

            {/* Requirements */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 whitespace-pre-line">{job.requirements}</p>
              </CardContent>
            </Card>

            {/* Benefits */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Benefits</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 whitespace-pre-line">{job.benefits}</p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* AI Match Score */}
            {isAuthenticated && matchScore && (
              <Card className="border-white/10" style={{ backgroundColor: '#1c2026' }}>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Star size={20} className="text-[#C9A227]" />
                    AI Match Score
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl font-bold text-[#00E5FF]">{matchScore.score}%</div>
                    <div className="flex-1">
                      <div className="w-full bg-[#262a31] rounded-full h-2">
                        <div
                          className="h-2 rounded-full"
                          style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', width: `${matchScore.score}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-300 mb-2">Your Strengths</p>
                      <div className="space-y-1">
                        {matchScore.skills.slice(0, 3).map((skill) => (
                          <div key={skill.skill} className="flex justify-between text-sm">
                            <span>{skill.skill}</span>
                            <span className="text-green-600 font-medium">{skill.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {matchScore.missing_skills.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-slate-300 mb-2">Skills to Develop</p>
                        <div className="flex flex-wrap gap-1">
                          {matchScore.missing_skills.map((skill) => (
                            <Badge key={skill} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Company Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">About the Company</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  {job.company?.logo && (
                    <img src={job.company?.logo} alt={job.company?.name} className="w-12 h-12 rounded" />
                  )}
                  <div>
                    <h4 className="font-semibold">{job.company?.name}</h4>
                    {job.company?.rating && (
                      <div className="flex items-center gap-1">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={
                                i < Math.floor(job.company?.rating || 0)
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-slate-600'
                              }
                            />
                          ))}
                        </div>
                        <span className="text-xs text-slate-400">{job.company?.rating}</span>
                      </div>
                    )}
                  </div>
                </div>

                {job.company?.size && (
                  <div className="flex items-center gap-2 text-sm">
                    <Users size={16} className="text-slate-400" />
                    <span>{job.company?.size} employees</span>
                  </div>
                )}

                {job.company?.website && (
                  <a
                    href={job.company?.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#00E5FF] hover:underline text-sm font-medium"
                  >
                    Visit website →
                  </a>
                )}

                <Link href={job.company?.id ? `/jobs?company=${job.company.id}` : '/jobs'}>
                  <Button variant="outline" className="w-full">
                    View All Jobs
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Key Details Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Key Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-semibold">Experience Level</p>
                  <p className="text-sm font-medium mt-1">{formatEnum(job.experienceLevel)}</p>
                </div>
                <div className="border-t pt-3">
                  <p className="text-xs text-slate-400 uppercase font-semibold">Job Type</p>
                  <p className="text-sm font-medium mt-1">{formatEnum(job.jobType)}</p>
                </div>
                <div className="border-t pt-3">
                  <p className="text-xs text-slate-400 uppercase font-semibold">Application Deadline</p>
                  <p className="text-sm font-medium mt-1">
                    {job.deadline ? safeDistanceToNow(job.deadline, 'Open') : 'Open'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Similar Jobs Section */}
        {similarJobs && similarJobs.length > 0 && (
          <div className="mt-12 pt-8 border-t">
            <h2 className="text-2xl font-bold mb-6">Similar Jobs</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {similarJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Apply Modal */}
      {isApplyOpen && (
        <ApplyModal
          job={job}
          onClose={() => setIsApplyOpen(false)}
          onSuccess={() => {
            setIsApplyOpen(false);
            router.push('/applications');
          }}
        />
      )}

      {/* Cover Letter Modal */}
      {coverLetterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setCoverLetterModal(false)}>
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-white/10 p-6"
            style={{ backgroundColor: '#1c2026' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Brain size={20} className="text-[#00E5FF]" />
                Generated Cover Letter
              </h3>
              <button onClick={() => setCoverLetterModal(false)} className="text-slate-400 hover:text-white"><X size={18} /></button>
            </div>
            <textarea
              value={coverLetterText}
              onChange={(e) => setCoverLetterText(e.target.value)}
              className="w-full h-72 p-4 rounded-xl border border-white/8 text-sm text-slate-200 resize-none outline-none focus:border-[#00E5FF]/40"
              style={{ backgroundColor: '#262a31' }}
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(coverLetterText);
                  setCoverLetterCopied(true);
                  setTimeout(() => setCoverLetterCopied(false), 2000);
                }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm rounded-xl font-bold hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
              >
                {coverLetterCopied ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy to Clipboard</>}
              </button>
              <button
                onClick={() => setCoverLetterModal(false)}
                className="px-6 py-2.5 text-sm rounded-xl border border-white/10 text-slate-300 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Apply Modal Component
function ApplyModal({
  job,
  onClose,
  onSuccess,
}: {
  job: Job;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [step, setStep] = useState(1);
  const [selectedResume, setSelectedResume] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [screeningAnswers, setScreeningAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch user's actual resumes from the API
  const { data: resumes = [], isLoading: resumesLoading } = useQuery({
    queryKey: ['my-resumes'],
    queryFn: async () => {
      const res = await api.get('/resume');
      const raw = (res.data as any)?.data ?? res.data;
      return Array.isArray(raw) ? raw : (raw?.resumes ?? raw?.items ?? []);
    },
    staleTime: 60_000,
  });

  // Auto-select the default resume if there's only one
  React.useEffect(() => {
    if (resumes.length === 1 && !selectedResume) {
      setSelectedResume(resumes[0].id);
    } else if (resumes.length > 0 && !selectedResume) {
      const defaultResume = resumes.find((r: any) => r.isDefault);
      if (defaultResume) setSelectedResume(defaultResume.id);
    }
  }, [resumes, selectedResume]);

  const hasScreeningQuestions = job.screeningQuestions && job.screeningQuestions.length > 0;
  const totalSteps = hasScreeningQuestions ? 2 : 1;

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      await api.post('/applications/apply', {
        jobId: job.id,
        resumeId: selectedResume,
        coverLetter,
        screeningAnswers,
      });
      toast.success('Application submitted successfully!');
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Apply to {job.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex gap-2 mb-6">
            {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 rounded ${step >= s ? '' : 'bg-[#262a31]'}`}
                style={step >= s ? { background: 'linear-gradient(135deg, #00E5FF, #00b8cc)' } : undefined}
              />
            ))}
          </div>

          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <Label>Select Resume</Label>
                {resumesLoading ? (
                  <div className="w-full p-2 border rounded mt-2 text-gray-400 text-sm">Loading resumes...</div>
                ) : resumes.length === 0 ? (
                  <div className="mt-2 p-3 border rounded bg-[#262a31] text-sm">
                    <p className="text-slate-400 mb-2">You don't have any resumes yet.</p>
                    <a href="/resume" className="text-[#00E5FF] hover:underline font-medium">
                      Create a resume →
                    </a>
                  </div>
                ) : (
                  <select
                    value={selectedResume}
                    onChange={(e) => setSelectedResume(e.target.value)}
                    className="w-full p-2 border rounded mt-2"
                  >
                    <option value="">Choose a resume...</option>
                    {resumes.map((r: any) => (
                      <option key={r.id} value={r.id}>
                        {r.name || r.title || 'Resume'}{r.isDefault ? ' (Default)' : ''} — v{r.version ?? 1}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <Label>Cover Letter</Label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Tell the company why you're a great fit..."
                  className="w-full p-3 border rounded mt-2 h-32"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {hasScreeningQuestions ? (
                job.screeningQuestions!.map((q) => (
                  <div key={q.id}>
                    <Label>{q.question}</Label>
                    {q.type === 'text' && (
                      <input
                        type="text"
                        value={screeningAnswers[q.id] || ''}
                        onChange={(e) => setScreeningAnswers({ ...screeningAnswers, [q.id]: e.target.value })}
                        className="w-full p-2 border rounded mt-2"
                      />
                    )}
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-sm">No additional questions — click Submit to apply.</p>
              )}
            </div>
          )}

          <div className="flex gap-4">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            {step < totalSteps ? (
              <Button
                onClick={() => setStep(step + 1)}
                className="ml-auto hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
                disabled={!selectedResume}
              >
                {hasScreeningQuestions ? 'Next' : 'Review'}
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                className="ml-auto hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
                disabled={isSubmitting || !selectedResume}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Application'}
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
