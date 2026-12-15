import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as NotificationController from '../controllers/notification.controller';
import prisma from '../config/database';
import { notificationService } from '../services/notification.service';

const router = Router();

router.get('/', authenticate, NotificationController.listNotifications);
router.get('/unread-count', authenticate, NotificationController.getUnreadCount);
router.get('/preferences', authenticate, NotificationController.getPreferences);
router.put('/preferences', authenticate, NotificationController.updatePreferences);
router.put('/read-all', authenticate, NotificationController.markAllRead);

// Recruiter: nudge panelists who still owe interview feedback for this recruiter's jobs.
router.post('/remind-feedback', authenticate, requireRole('RECRUITER'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const jobs = await prisma.job.findMany({ where: { postedById: userId }, select: { id: true } });
    const jobIds = jobs.map((j) => j.id);
    const interviews = await prisma.interview.findMany({
      where: { jobId: { in: jobIds }, scheduledAt: { lt: new Date() }, status: { not: 'CANCELLED' } },
      select: { id: true, panelists: { select: { userId: true } }, feedback: { select: { id: true } } },
    });
    const pending = interviews.filter((i) => (i.feedback?.length ?? 0) === 0);
    const panelistIds = new Set<string>();
    for (const i of pending) for (const p of i.panelists) panelistIds.add(p.userId);

    let remindersSent = 0;
    for (const pid of panelistIds) {
      await notificationService.createNotification(
        pid,
        'INTERVIEW_REMINDER',
        'Interview feedback reminder',
        'You have pending interview scorecards to complete.',
        {}
      );
      remindersSent++;
    }
    return res.json({ success: true, data: { remindersSent, pendingInterviews: pending.length } });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id/read', authenticate, NotificationController.markRead);

export default router;
