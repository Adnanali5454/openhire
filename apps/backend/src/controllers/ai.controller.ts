import { Request, Response, NextFunction } from 'express';
import aiService from '../services/ai.service';
import { AppError } from '../utils/errors';

export const optimizeResume = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { resumeId, resumeContent, jobDescription } = req.body;
    if (!jobDescription) throw new AppError('BAD_REQUEST', 400, 'jobDescription is required');

    let content = resumeContent;

    // If resumeId provided, look up the resume content from the database
    if (resumeId && !content) {
      const prisma = (await import('../config/database')).default;
      const resume = await prisma.resume.findUnique({ where: { id: resumeId } });
      if (!resume) throw new AppError('NOT_FOUND', 404, 'Resume not found');
      content = resume.content;
    }

    if (!content) throw new AppError('BAD_REQUEST', 400, 'resumeContent or resumeId is required');

    const result = await aiService.optimizeResume(content, jobDescription);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const generateCoverLetter = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { profile, job, jobId, userId } = req.body;

    let resolvedProfile = profile;
    let resolvedJob = job;

    if ((!resolvedProfile || !resolvedJob) && (jobId || req.user?.id)) {
      const prisma = (await import('../config/database')).default;
      if (jobId && !resolvedJob) {
        resolvedJob = await prisma.job.findFirst({ where: { OR: [{ id: jobId }, { slug: jobId }] }, include: { company: true } });
      }
      const uid = req.user?.id || userId;
      if (uid && !resolvedProfile) {
        const user = await prisma.user.findUnique({ where: { id: uid }, select: { profile: true, workExperiences: true, skills: true, education: true } });
        resolvedProfile = user;
      }
    }

    if (!resolvedProfile || !resolvedJob) throw new AppError('BAD_REQUEST', 400, 'profile and job are required');
    const result = await aiService.generateCoverLetter(resolvedProfile, resolvedJob);
    res.json({ success: true, data: { coverLetter: result } });
  } catch (err) { next(err); }
};

export const calculateJobMatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let { profile, job } = req.body as any;
    const { jobId } = req.body as any;
    const prisma = (await import('../config/database')).default;

    // Resolve the job from a jobId/slug when a full object isn't supplied
    if (!job && jobId) {
      job = await prisma.job.findFirst({
        where: { OR: [{ id: jobId }, { slug: jobId }] },
        include: { company: true },
      });
    }
    // Resolve the candidate profile from the authenticated user
    if (!profile && req.user?.id) {
      profile = await prisma.user.findUnique({
        where: { id: req.user.id },
        // Only what the match needs: the whole user row holds the password hash and 2FA secret,
        // and this object is sent to the AI provider.
        select: { profile: true, skills: true, workExperiences: true },
      });
    }

    if (!profile || !job) throw new AppError('BAD_REQUEST', 400, 'A job (or jobId) and an authenticated profile are required');
    const result = await aiService.calculateJobMatch(profile, job);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const rankCandidates = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let { job, applications } = req.body as any;
    const { jobId, applicationIds } = req.body as any;
    const prisma = (await import('../config/database')).default;

    if (!job && jobId) {
      job = await prisma.job.findFirst({ where: { OR: [{ id: jobId }, { slug: jobId }] } });
    }
    // Hydrate candidate objects from applicationIds when only ids are supplied
    if (!applications && Array.isArray(applicationIds) && applicationIds.length) {
      const apps = await prisma.application.findMany({
        where: {
          id: { in: applicationIds },
          // Recruiters can only rank people who applied to their own jobs.
          ...(req.user!.role === 'ADMIN' ? {} : { job: { postedById: req.user!.id } }),
        },
        include: { user: { include: { profile: true, skills: true, workExperiences: true } } },
      });
      applications = apps.map((a: any) => ({
        id: a.id,
        name: `${a.user?.profile?.firstName ?? ''} ${a.user?.profile?.lastName ?? ''}`.trim() || a.user?.email,
        headline: a.user?.profile?.headline,
        skills: a.user?.skills?.map((s: any) => s.name) ?? [],
        experiences: a.user?.workExperiences ?? [],
      }));
    }

    if (!job || !applications) throw new AppError('BAD_REQUEST', 400, 'job (or jobId) and applications (or applicationIds) are required');
    const result = await aiService.rankCandidates(job, applications);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const generateInterviewPrep = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let { job, company } = req.body as any;
    const { jobId } = req.body as any;
    if (!job && jobId) {
      const prisma = (await import('../config/database')).default;
      job = await prisma.job.findFirst({ where: { OR: [{ id: jobId }, { slug: jobId }] }, include: { company: true } });
      company = company || (job as any)?.company;
    }
    if (!job) throw new AppError('BAD_REQUEST', 400, 'job (or jobId) is required');
    const result = await aiService.generateInterviewPrep(job, company || {});
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const checkHealth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const health = await aiService.checkHealth();
    res.json({ success: true, data: health });
  } catch (err) { next(err); }
};

export const suggestBullets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { experience } = req.body;
    if (!experience) throw new AppError('BAD_REQUEST', 400, 'experience is required');
    const result = await aiService.suggestResumeBullets(experience);
    res.json({ success: true, data: { bullets: result } });
  } catch (err) { next(err); }
};
