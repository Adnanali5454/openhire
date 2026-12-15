import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as AnalyticsController from '../controllers/analytics.controller';

const router = Router();

// Specific stat endpoints
router.get('/applications', authenticate, AnalyticsController.getApplicationStats);
router.get('/profile', authenticate, AnalyticsController.getProfileViews);

// Role-specific analytics dashboards
router.get('/job-seeker', authenticate, requireRole('JOB_SEEKER'), AnalyticsController.getJobSeekerAnalytics);
router.get('/recruiter', authenticate, requireRole('RECRUITER'), AnalyticsController.getRecruiterAnalytics);
router.get('/company/:id', authenticate, AnalyticsController.getCompanyAnalytics);
router.get('/counselor', authenticate, requireRole('CAREER_COUNSELOR'), AnalyticsController.getCounselorAnalytics);

// Generic analytics endpoint — role-aware, returns dashboard for current user's role
router.get('/', authenticate, async (req: any, res: any, next: any) => {
  try {
    const role = req.user?.role;
    let data: any;
    const { analyticsService } = await import('../services/analytics.service');
    if (role === 'JOB_SEEKER') {
      data = await analyticsService.getJobSeekerDashboard(req.user.id);
    } else if (role === 'RECRUITER') {
      data = await analyticsService.getRecruiterDashboard(req.user.id);
    } else if (role === 'CAREER_COUNSELOR') {
      data = await analyticsService.getCounselorDashboard(req.user.id);
    } else {
      data = {};
    }
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

export default router;
