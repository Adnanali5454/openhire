import { Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { adminService } from '../services/admin.service';
import { aiService } from '../services/ai.service';
import prisma from '../config/database';

const notImplemented = (req: Request, res: Response) => {
  res.status(501).json({ success: false, error: { code: 'NOT_IMPLEMENTED', message: 'Not implemented' } });
};

export const getDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await adminService.getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
};

// Split dashboard routes — admin frontend calls /dashboard/metrics and /dashboard/charts separately
export const getDashboardMetrics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await adminService.getDashboardStats();
    // Shape the metrics the admin frontend expects
    const usersByRole: Record<string, number> = stats.usersByRole ?? {};
    res.json({
      success: true,
      data: {
        totalUsers: Object.values(usersByRole).reduce((a: number, b: number) => a + b, 0),
        totalJobs: stats.totalJobs ?? 0,
        totalApplications: stats.totalApplications ?? 0,
        totalSubscriptions: stats.totalSubscriptions ?? 0,
        usersByRole,
        auditLogs: stats.auditLogs ?? 0,
      },
    });
  } catch (err) { next(err); }
};

export const getDashboardCharts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Return chart data — prisma-computed monthly breakdowns
    const now = new Date();
    const months: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(d.toLocaleString('en-US', { month: 'short' }));
    }
    const [userCounts, jobCounts, appCounts] = await Promise.all([
      prisma.$queryRaw`
        SELECT DATE_TRUNC('month', "createdAt") AS month, COUNT(*)::int AS count
        FROM "User"
        WHERE "createdAt" >= NOW() - INTERVAL '6 months'
        GROUP BY 1 ORDER BY 1
      `.catch(() => []),
      prisma.$queryRaw`
        SELECT DATE_TRUNC('month', "createdAt") AS month, COUNT(*)::int AS count
        FROM "Job"
        WHERE "createdAt" >= NOW() - INTERVAL '6 months'
        GROUP BY 1 ORDER BY 1
      `.catch(() => []),
      prisma.$queryRaw`
        SELECT DATE_TRUNC('month', "createdAt") AS month, COUNT(*)::int AS count
        FROM "Application"
        WHERE "createdAt" >= NOW() - INTERVAL '6 months'
        GROUP BY 1 ORDER BY 1
      `.catch(() => []),
    ]);
    res.json({
      success: true,
      data: {
        months,
        userGrowth: (userCounts as any[]).map((r: any) => r.count ?? 0),
        jobGrowth: (jobCounts as any[]).map((r: any) => r.count ?? 0),
        applicationGrowth: (appCounts as any[]).map((r: any) => r.count ?? 0),
      },
    });
  } catch (err) { next(err); }
};

// Users
export const listUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, role, status, search } = req.query;
    const result = await adminService.listUsers({ role, status, search }, Number(page), Number(limit));
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const getUsers = listUsers;

export const getUserDetail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await adminService.getUserDetail(req.params.id);
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

export const updateUserStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await adminService.updateUserStatus(req.params.id, req.body.status, req.body.reason);
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await adminService.deleteUser(req.params.id);
    res.json({ success: true, data: null });
  } catch (err) { next(err); }
};

export const impersonateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const targetUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true, status: true, emailVerified: true },
    });
    if (!targetUser) {
      return res.status(404).json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
    }
    if (targetUser.role === 'ADMIN') {
      return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Cannot impersonate another admin' } });
    }
    // Generate an impersonation access token using the standard signer so the
    // auth middleware (which reads `id`/`role`) accepts it.
    const { generateAccessToken } = require('../utils/jwt');
    const token = generateAccessToken({
      id: targetUser.id,
      email: targetUser.email,
      role: targetUser.role,
      emailVerified: targetUser.emailVerified,
    });
    res.json({ success: true, data: { token, user: targetUser } });
  } catch (err) { next(err); }
};

export const resetUserPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'New password must be at least 8 characters' } });
    }
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash(newPassword, 12);
    // Use $executeRaw to bypass Prisma's type restriction on the password field
    await prisma.$executeRaw`UPDATE "User" SET "passwordHash" = ${hashed} WHERE id = ${id}`;
    // Invalidate all existing refresh tokens for this user
    await prisma.refreshToken.deleteMany({ where: { userId: id } }).catch(() => {});
    res.json({ success: true, data: { message: 'Password reset successfully. User will need to log in again.' } });
  } catch (err) { next(err); }
};

// Jobs
export const listAdminJobs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const result = await adminService.listJobs({ status, search }, Number(page), Number(limit));
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const getJobs = listAdminJobs;

export const updateJobStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const job = await adminService.updateJobStatus(req.params.id, req.body.status);
    res.json({ success: true, data: job });
  } catch (err) { next(err); }
};

export const deleteAdminJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await prisma.job.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (err) { next(err); }
};

// Companies
export const listAdminCompanies = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const result = await adminService.listCompanies({ status, search }, Number(page), Number(limit));
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const getCompanies = listAdminCompanies;

export const verifyCompany = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const company = await adminService.verifyCompany(req.params.id, req.body.verified);
    res.json({ success: true, data: company });
  } catch (err) { next(err); }
};

export const updateCompanyStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const company = await adminService.updateCompanyStatus(req.params.id, req.body.status);
    res.json({ success: true, data: company });
  } catch (err) { next(err); }
};

// Reports
export const listReports = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const result = await adminService.getReports({ page: Number(page), limit: Number(limit), status: status as string });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const getReports = listReports;

export const resolveReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const report = await adminService.resolveReport(req.params.id, req.body.action, req.user!.id);
    res.json({ success: true, data: report });
  } catch (err) { next(err); }
};

// Subscriptions & Revenue
export const listSubscriptions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const result = await adminService.getSubscriptions({ page: Number(page), limit: Number(limit) });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const getSubscriptions = listSubscriptions;

export const updateSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const subscription = await prisma.userSubscription.update({
      where: { id },
      data,
    });
    res.json({ success: true, data: subscription });
  } catch (err) { next(err); }
};

export const getRevenueAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await adminService.getRevenueAnalytics(req.query.period as string);
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
};

export const getRevenueStats = getRevenueAnalytics;

// Audit
export const getAuditLogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const result = await adminService.getAuditLogs({ page: Number(page), limit: Number(limit) });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const getAuditLog = getAuditLogs;

// Settings — return runtime environment metadata (safe subset)
export const getSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({
      success: true,
      data: {
        emailVerificationEnabled: process.env.ENABLE_EMAIL_VERIFICATION === 'true',
        twoFactorEnabled: process.env.ENABLE_TWO_FACTOR === 'true',
        socialLoginEnabled: process.env.ENABLE_SOCIAL_LOGIN === 'true',
        maxFileSize: process.env.MAX_FILE_SIZE || '10485760',
        allowedFileTypes: process.env.ALLOWED_FILE_TYPES || 'jpg,jpeg,png,webp,pdf,docx',
      },
    });
  } catch (err) { next(err); }
};

export const updateSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Settings are environment-based; in production use a DB config table
    res.json({ success: true, data: { message: 'Settings update acknowledged. Restart may be required for env changes.' } });
  } catch (err) { next(err); }
};

// Discount codes
export const listDiscountCodes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const result = await adminService.listDiscountCodes(Number(page), Number(limit));
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const createDiscountCode = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const code = await adminService.createDiscountCode(req.body);
    res.status(201).json({ success: true, data: code });
  } catch (err) { next(err); }
};

export const updateDiscountCode = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const code = await adminService.updateDiscountCode(req.params.id, req.body);
    res.json({ success: true, data: code });
  } catch (err) { next(err); }
};

// ─── Blog Posts ──────────────────────────────────────────────────────────────
export const listBlogPosts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 18, category, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { title: { contains: String(search), mode: 'insensitive' } },
        { excerpt: { contains: String(search), mode: 'insensitive' } },
        { content: { contains: String(search), mode: 'insensitive' } },
      ];
    }
    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        select: { id: true, title: true, slug: true, excerpt: true, category: true, tags: true, coverImage: true, status: true, publishedAt: true, createdAt: true },
      }),
      prisma.blogPost.count({ where }),
    ]);
    res.json({ success: true, data: { posts, total, page: Number(page), limit: Number(limit) } });
  } catch (err) { next(err); }
};

export const getBlogPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;
    const post = await prisma.blogPost.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
    });
    if (!post) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Post not found' } });
    // Increment view count
    await prisma.blogPost.update({ where: { id: post.id }, data: { viewCount: { increment: 1 } } });
    res.json({ success: true, data: post });
  } catch (err) { next(err); }
};

export const createBlogPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, slug, content, excerpt, category, tags, status, coverImage } = req.body;
    if (!title || !slug || !content) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Title, slug, and content are required' } });
    }
    const post = await prisma.blogPost.create({
      data: { title, slug, content, excerpt, category, tags, status: status || 'DRAFT', coverImage, authorId: req.user?.id },
    });
    res.status(201).json({ success: true, data: post });
  } catch (err) { next(err); }
};

export const updateBlogPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.blogPost.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Post not found' } });
    const { title, slug, content, excerpt, category, tags, status, coverImage } = req.body;
    const post = await prisma.blogPost.update({ where: { id: req.params.id }, data: { title, slug, content, excerpt, category, tags, status, coverImage } });
    res.json({ success: true, data: post });
  } catch (err) { next(err); }
};

export const deleteBlogPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.blogPost.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: null });
  } catch (err) { next(err); }
};

// ─── Courses ─────────────────────────────────────────────────────────────────
export const listCourses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, category, level } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: any = { isActive: true };
    if (category) where.category = category;
    if (level) where.level = level;

    const userId = req.user?.id;
    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { order: 'asc' },
        include: userId ? { userProgress: { where: { userId }, select: { progress: true, completed: true } } } : undefined,
      }),
      prisma.course.count({ where }),
    ]);

    // Flatten progress onto each course
    const enriched = courses.map((c: any) => {
      const progress = c.userProgress?.[0] ?? null;
      const { userProgress, ...rest } = c;
      return { ...rest, progress: progress?.progress ?? 0, completed: progress?.completed ?? false };
    });

    res.json({ success: true, data: { courses: enriched, total, page: Number(page), limit: Number(limit) } });
  } catch (err) { next(err); }
};

export const getCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const course = await prisma.course.findUnique({ where: { id: req.params.id } });
    if (!course) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Course not found' } });
    res.json({ success: true, data: course });
  } catch (err) { next(err); }
};

export const createCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title, description, category, level, format,
      url, imageUrl, provider, duration, isPremium, isActive, order,
    } = req.body;
    if (!title?.trim()) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Course title is required' } });
    }
    const course = await prisma.course.create({
      data: {
        title: title.trim(),
        description: description ?? null,
        category: category ?? null,
        level: level ?? null,
        format: format ?? null,
        url: url ?? null,
        imageUrl: imageUrl ?? null,
        provider: provider ?? null,
        duration: duration ?? null,
        isPremium: Boolean(isPremium ?? false),
        isActive: Boolean(isActive ?? true),
        order: Number(order ?? 0),
      },
    });
    res.status(201).json({ success: true, data: course });
  } catch (err) { next(err); }
};

export const updateCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Course not found' } });
    }
    const {
      title, description, category, level, format,
      url, imageUrl, provider, duration, isPremium, isActive, order,
    } = req.body;
    const course = await prisma.course.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: String(title).trim() }),
        ...(description !== undefined && { description }),
        ...(category !== undefined && { category }),
        ...(level !== undefined && { level }),
        ...(format !== undefined && { format }),
        ...(url !== undefined && { url }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(provider !== undefined && { provider }),
        ...(duration !== undefined && { duration }),
        ...(isPremium !== undefined && { isPremium: Boolean(isPremium) }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        ...(order !== undefined && { order: Number(order) }),
      },
    });
    res.json({ success: true, data: course });
  } catch (err) { next(err); }
};

export const deleteCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Course not found' } });
    }
    // Soft-delete: mark inactive rather than hard delete to preserve user progress
    await prisma.course.update({ where: { id }, data: { isActive: false } });
    res.json({ success: true, data: { message: 'Course deactivated successfully' } });
  } catch (err) { next(err); }
};

export const updateCourseProgress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { progress, completed } = req.body;
    const record = await prisma.userCourseProgress.upsert({
      where: { userId_courseId: { userId: req.user!.id, courseId: req.params.id } },
      update: { progress: Number(progress), completed: Boolean(completed), ...(completed ? { completedAt: new Date() } : {}) },
      create: { userId: req.user!.id, courseId: req.params.id, progress: Number(progress), completed: Boolean(completed) },
    });
    res.json({ success: true, data: record });
  } catch (err) { next(err); }
};

// The authenticated user's own course enrollments/progress (powers enrolled state + certificates)
export const getMyCourseProgress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const records = await prisma.userCourseProgress.findMany({
      where: { userId },
      include: { course: { select: { id: true, title: true, category: true, level: true, imageUrl: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: records });
  } catch (err) { next(err); }
};

// ─── Admin Applications (platform-wide view) ─────────────────────────────────
export const listAdminApplications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, pageSize = 20, status, company } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const where: any = {};
    if (status) where.status = status;
    if (company) where.job = { company: { name: { contains: String(company), mode: 'insensitive' } } };

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: Number(pageSize),
        orderBy: { appliedAt: 'desc' },
        include: {
          job: { include: { company: true } },
          user: { include: { profile: true } },
        },
      }),
      prisma.application.count({ where }),
    ]);

    const shaped = applications.map((a: any) => ({
      id: a.id,
      status: a.status,
      appliedAt: a.appliedAt,
      matchScore: a.aiMatchScore ?? 0,
      candidateName: a.user?.profile
        ? `${a.user.profile.firstName ?? ''} ${a.user.profile.lastName ?? ''}`.trim()
        : a.user?.email ?? 'Unknown',
      candidateEmail: a.user?.email ?? '',
      jobTitle: a.job?.title ?? '—',
      company: a.job?.company?.name ?? '—',
    }));

    res.json({ success: true, data: shaped, total, page: Number(page), pageSize: Number(pageSize) });
  } catch (err) { next(err); }
};

export const getAdminApplicationDetail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const app = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: {
        job: { include: { company: true } },
        user: { include: { profile: true } },
      },
    });
    if (!app) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Application not found' } });
    res.json({ success: true, data: app });
  } catch (err) { next(err); }
};

// ─── Admin Notifications ──────────────────────────────────────────────────────
export const broadcastNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, message, type = 'INFO', targetRole } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Title and message are required' } });
    }
    const where: any = { status: 'ACTIVE' };
    if (targetRole) where.role = targetRole;
    const users = await prisma.user.findMany({ where, select: { id: true } });
    await prisma.notification.createMany({
      data: users.map((u: any) => ({
        userId: u.id,
        type,
        title,
        message,
        isRead: false,
      })),
      skipDuplicates: true,
    });
    res.json({ success: true, data: { sent: users.length } });
  } catch (err) { next(err); }
};

export const listAdminNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, pageSize = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({ skip, take: Number(pageSize), orderBy: { createdAt: 'desc' } }),
      prisma.notification.count(),
    ]);
    res.json({ success: true, data: notifications, total });
  } catch (err) { next(err); }
};

// Counselors
export const listCounselorApplications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const result = await adminService.listCounselorApplications(Number(page), Number(limit), status as string);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const approveCounselor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await adminService.approveCounselor(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const rejectCounselor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await adminService.rejectCounselor(req.params.id, req.body.reason || '');
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

// ─── AI Configuration ────────────────────────────────────────────────────────

export const getAIStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const health = await aiService.checkHealth();

    const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    let availableModels: string[] = [];
    try {
      const tagsRes = await axios.get(`${ollamaUrl}/api/tags`, { timeout: 5000 });
      availableModels = (tagsRes.data?.models || []).map((m: any) => m.name);
    } catch {
      // Ollama not reachable — leave availableModels empty
    }

    res.json({
      success: true,
      data: {
        ...health,
        config: {
          provider: process.env.AI_PROVIDER || 'auto',
          ollamaUrl,
          ollamaModel: process.env.OLLAMA_MODEL || 'llama3.1:8b',
          hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
          hasOpenAIKey: !!process.env.OPENAI_API_KEY,
          anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5-20251001',
          openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        },
        availableModels,
      },
    });
  } catch (err) { next(err); }
};

export const testAIConnection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { url } = req.body;
    const testUrl = (url as string) || process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

    try {
      const tagsRes = await axios.get(`${testUrl}/api/tags`, { timeout: 5000 });
      const models = (tagsRes.data?.models || []).map((m: any) => m.name);
      res.json({
        success: true,
        data: { connected: true, models, message: `Connected to Ollama at ${testUrl}` },
      });
    } catch {
      res.json({
        success: true,
        data: { connected: false, models: [], message: `Cannot reach Ollama at ${testUrl}` },
      });
    }
  } catch (err) { next(err); }
};
