import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as JobController from '../controllers/job.controller';
import prisma from '../config/database';
import { parsePagination } from '../utils/pagination';

const router = Router();

router.get('/', optionalAuth, JobController.searchJobs);
router.get('/saved', authenticate, requireRole('JOB_SEEKER'), JobController.getSavedJobs);

// Recruiter's own posted jobs — must be before /:slug catch-all
router.get('/my-jobs', authenticate, requireRole('RECRUITER'), async (req: any, res: any, next: any) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const { skip } = parsePagination({ page: Number(page), limit: Number(limit) });
    const where: any = { postedById: req.user.id };
    if (status && status !== 'all') where.status = String(status).toUpperCase();
    const [jobs, total] = await Promise.all([
      prisma.job.findMany({ where, skip, take: Number(limit), include: { company: true, _count: { select: { applications: true } } }, orderBy: { createdAt: 'desc' } }),
      prisma.job.count({ where }),
    ]);
    // Normalize for frontend
    const normalized = jobs.map((j: any) => ({ ...j, applicationCount: j._count?.applications ?? 0 }));
    res.json({ success: true, data: normalized, meta: { total, page: Number(page), limit: Number(limit) } });
  } catch (err) { next(err); }
});

// Recommended jobs for job seeker — must be before /:slug catch-all
router.get('/recommended', authenticate, requireRole('JOB_SEEKER'), async (req: any, res: any, next: any) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { skip } = parsePagination({ page: Number(page), limit: Number(limit) });
    // Return published jobs — can be enhanced with preference matching later
    const [jobs, total] = await Promise.all([
      prisma.job.findMany({ where: { status: 'PUBLISHED' }, skip, take: Number(limit), include: { company: true }, orderBy: { createdAt: 'desc' } }),
      prisma.job.count({ where: { status: 'PUBLISHED' } }),
    ]);
    res.json({ success: true, data: jobs, meta: { total, page: Number(page), limit: Number(limit) } });
  } catch (err) { next(err); }
});

router.get('/:slugOrId/similar', optionalAuth, JobController.getSimilarJobs);
router.get('/:slugOrId', optionalAuth, JobController.getJob);
router.post('/', authenticate, requireRole('RECRUITER'), JobController.createJob);
router.put('/:id', authenticate, requireRole('RECRUITER'), JobController.updateJob);
router.delete('/:id', authenticate, requireRole('RECRUITER'), JobController.deleteJob);
router.post('/:id/publish', authenticate, requireRole('RECRUITER'), JobController.publishJob);
router.post('/:id/pause', authenticate, requireRole('RECRUITER'), JobController.pauseJob);
router.post('/:id/close', authenticate, requireRole('RECRUITER'), JobController.closeJob);
router.post('/:id/duplicate', authenticate, requireRole('RECRUITER'), JobController.duplicateJob);
router.get('/:id/applicants', authenticate, requireRole('RECRUITER'), JobController.getApplicants);
router.get('/:id/analytics', authenticate, requireRole('RECRUITER'), JobController.getJobAnalytics);
router.post('/:id/save', authenticate, requireRole('JOB_SEEKER'), JobController.saveJob);
router.delete('/:id/save', authenticate, requireRole('JOB_SEEKER'), JobController.unsaveJob);

export default router;
