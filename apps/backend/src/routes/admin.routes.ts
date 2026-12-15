import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as AdminController from '../controllers/admin.controller';

const router = Router();

// All admin routes require authentication + ADMIN role
router.use(authenticate, requireRole('ADMIN'));

// Dashboard — main stats + split metric/chart sub-routes (admin frontend calls these)
router.get('/dashboard', AdminController.getDashboardStats);
router.get('/dashboard/metrics', AdminController.getDashboardMetrics);
router.get('/dashboard/charts', AdminController.getDashboardCharts);

// Users
router.get('/users', AdminController.listUsers);
router.get('/users/:id', AdminController.getUserDetail);
router.put('/users/:id/status', AdminController.updateUserStatus);
router.delete('/users/:id', AdminController.deleteUser);
router.post('/users/:id/impersonate', AdminController.impersonateUser);
router.post('/users/:id/reset-password', AdminController.resetUserPassword);

// Jobs
router.get('/jobs', AdminController.listAdminJobs);
router.put('/jobs/:id/status', AdminController.updateJobStatus);
router.delete('/jobs/:id', AdminController.deleteAdminJob);

// Companies
router.get('/companies', AdminController.listAdminCompanies);
router.put('/companies/:id/verify', AdminController.verifyCompany);
router.put('/companies/:id/status', AdminController.updateCompanyStatus);

// Applications (admin view — all applications across platform)
router.get('/applications', AdminController.listAdminApplications);
router.get('/applications/:id', AdminController.getAdminApplicationDetail);

// Reports
router.get('/reports', AdminController.listReports);
router.put('/reports/:id/resolve', AdminController.resolveReport);

// Subscriptions & Revenue
router.get('/subscriptions', AdminController.listSubscriptions);
router.put('/subscriptions/:id', AdminController.updateSubscription);
router.get('/revenue', AdminController.getRevenueAnalytics);

// Blog & Courses
router.get('/blog', AdminController.listBlogPosts);
router.post('/blog', AdminController.createBlogPost);
router.put('/blog/:id', AdminController.updateBlogPost);
router.delete('/blog/:id', AdminController.deleteBlogPost);
router.get('/courses', AdminController.listCourses);
router.post('/courses', AdminController.createCourse);
router.put('/courses/:id', AdminController.updateCourse);
router.delete('/courses/:id', AdminController.deleteCourse);

// Counselors
router.get('/counselors', AdminController.listCounselorApplications);
router.put('/counselors/:id/approve', AdminController.approveCounselor);
router.put('/counselors/:id/reject', AdminController.rejectCounselor);

// AI Configuration (live status + connection test)
router.get('/ai/status', AdminController.getAIStatus);
router.post('/ai/test-connection', AdminController.testAIConnection);

// System
router.get('/audit', AdminController.getAuditLog);
router.get('/settings', AdminController.getSettings);
router.put('/settings', AdminController.updateSettings);
router.get('/discount-codes', AdminController.listDiscountCodes);
router.post('/discount-codes', AdminController.createDiscountCode);
router.put('/discount-codes/:id', AdminController.updateDiscountCode);

// Notifications broadcast
router.post('/notifications/broadcast', AdminController.broadcastNotification);
router.get('/notifications', AdminController.listAdminNotifications);

export default router;
