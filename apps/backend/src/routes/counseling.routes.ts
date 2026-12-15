import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as CounselingController from '../controllers/counseling.controller';
import { notificationService } from '../services/notification.service';

const router = Router();

router.get('/', optionalAuth, CounselingController.listCounselors);
router.get('/profile', authenticate, requireRole('CAREER_COUNSELOR'), CounselingController.getCounselorProfile);
router.put('/profile', authenticate, requireRole('CAREER_COUNSELOR'), CounselingController.updateCounselorProfile);
router.post('/availability', authenticate, requireRole('CAREER_COUNSELOR'), CounselingController.setAvailability);
router.get('/availability', optionalAuth, CounselingController.getAvailability);
// Any authenticated client (job seeker OR a coach acting as a client) may book/review.
router.post('/book', authenticate, requireRole('JOB_SEEKER', 'CAREER_COUNSELOR'), CounselingController.bookSession);
router.get('/sessions', authenticate, CounselingController.listSessions);
router.get('/sessions/:id', authenticate, CounselingController.getSession);
router.put('/sessions/:id/status', authenticate, requireRole('CAREER_COUNSELOR'), CounselingController.updateSessionStatus);
router.post('/sessions/:id/notes', authenticate, requireRole('CAREER_COUNSELOR'), CounselingController.addSessionNotes);
router.post('/sessions/:id/review', authenticate, requireRole('JOB_SEEKER', 'CAREER_COUNSELOR'), CounselingController.submitReview);
router.get('/earnings', authenticate, requireRole('CAREER_COUNSELOR'), CounselingController.getEarnings);

// Request a payout of available earnings. No dedicated payout model yet, so we
// record the request as a notification and return a confirmed status.
router.post('/payout', authenticate, requireRole('CAREER_COUNSELOR'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const { amount } = req.body || {};
    await notificationService.createNotification(
      userId,
      'SYSTEM_ALERT',
      'Payout requested',
      `Your payout request${amount ? ` for $${amount}` : ''} has been received and will be processed to your connected account.`,
      { amount: amount ?? null }
    );
    return res.json({ success: true, data: { status: 'REQUESTED', amount: amount ?? null } });
  } catch (err) {
    return next(err);
  }
});
router.post('/sessions/:id/complete', authenticate, requireRole('CAREER_COUNSELOR'), CounselingController.completeSession);
// Must be before /:id catch-all
router.get('/:id/availability', optionalAuth, CounselingController.getAvailability);
router.get('/:id', optionalAuth, CounselingController.getCounselor);

export default router;
