import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as ContentController from '../controllers/admin.controller';

const router = Router();

router.get('/blog', optionalAuth, ContentController.listBlogPosts);
router.get('/blog/:slug', optionalAuth, ContentController.getBlogPost);
router.post('/blog', authenticate, requireRole('ADMIN'), ContentController.createBlogPost);
router.put('/blog/:id', authenticate, requireRole('ADMIN'), ContentController.updateBlogPost);
router.delete('/blog/:id', authenticate, requireRole('ADMIN'), ContentController.deleteBlogPost);
router.get('/courses', authenticate, ContentController.listCourses);
router.get('/courses/my/progress', authenticate, ContentController.getMyCourseProgress);
router.get('/courses/:id', authenticate, ContentController.getCourse);
router.put('/courses/:id/progress', authenticate, ContentController.updateCourseProgress);

export default router;
