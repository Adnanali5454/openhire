import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as InterviewController from '../controllers/interview.controller';

const router = Router();

router.get('/', authenticate, InterviewController.listInterviews);
router.post('/', authenticate, requireRole('RECRUITER'), InterviewController.scheduleInterview);
router.get('/:id', authenticate, InterviewController.getInterview);
router.put('/:id', authenticate, requireRole('RECRUITER'), InterviewController.updateInterview);
router.delete('/:id/cancel', authenticate, requireRole('RECRUITER'), InterviewController.cancelInterview);
router.put('/:id/status', authenticate, InterviewController.updateInterviewStatus);
router.post('/:id/panelists', authenticate, requireRole('RECRUITER'), InterviewController.addPanelist);
router.delete('/:id/panelists/:userId', authenticate, requireRole('RECRUITER'), InterviewController.removePanelist);
router.post('/:id/feedback', authenticate, InterviewController.submitFeedback);
router.get('/:id/feedback', authenticate, requireRole('RECRUITER'), InterviewController.getFeedback);

export default router;
