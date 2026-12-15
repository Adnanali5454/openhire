import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as ApplicationController from '../controllers/application.controller';

const router = Router();

router.post('/apply', authenticate, requireRole('JOB_SEEKER'), ApplicationController.applyToJob);
// Alias: POST / → same as /apply (frontend sends to /applications)
router.post('/', authenticate, requireRole('JOB_SEEKER'), ApplicationController.applyToJob);
router.get('/my', authenticate, requireRole('JOB_SEEKER'), ApplicationController.getMyApplications);
// GET / — role-aware: seekers get their own, recruiters get theirs
router.get('/', authenticate, (req: any, res: any, next: any) => {
  if (req.user?.role === 'JOB_SEEKER') {
    return ApplicationController.getMyApplications(req, res, next);
  }
  return ApplicationController.getRecruiterApplications(req, res, next);
});
router.get('/export/csv', authenticate, requireRole('RECRUITER'), ApplicationController.exportCsv);
router.post('/bulk-status', authenticate, requireRole('RECRUITER'), ApplicationController.bulkUpdateStatus);
router.get('/:id', authenticate, ApplicationController.getApplication);
router.put('/:id/status', authenticate, requireRole('RECRUITER'), ApplicationController.updateStatus);
router.put('/:id/notes', authenticate, requireRole('RECRUITER'), ApplicationController.updateNotes);
router.delete('/:id/withdraw', authenticate, requireRole('JOB_SEEKER'), ApplicationController.withdrawApplication);

export default router;
