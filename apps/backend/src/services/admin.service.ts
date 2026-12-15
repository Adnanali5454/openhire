// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import { UserStatus } from '@prisma/client';

export class AdminService {
  async getDashboardStats() {
    const [usersByRole, totalJobs, totalApplications, subscriptions, auditLogCount] = await Promise.all([
      prisma.user.groupBy({
        by: ['role'],
        _count: true,
      }),
      prisma.job.count(),
      prisma.application.count(),
      prisma.userSubscription.groupBy({
        by: ['planId'],
        _count: true,
      }),
      prisma.adminAuditLog.count(),
    ]);

    const userStats: Record<string, number> = {};
    for (const group of usersByRole) {
      userStats[group.role] = group._count;
    }

    return {
      usersByRole: userStats,
      totalJobs,
      totalApplications,
      totalSubscriptions: subscriptions.length,
      auditLogs: auditLogCount,
    };
  }

  async listUsers(filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const where: any = {};
    if (filters.role) where.role = filters.role;
    if (filters.status) where.status = filters.status;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: { profile: true, subscription: true },
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total };
  }

  // Aliases for controller compatibility
  async getUsers(params: { page: number; limit: number; role?: string; status?: string; search?: string }) {
    return this.listUsers(params, params.page, params.limit);
  }

  async getUserDetail(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
        subscription: { include: { plan: true } },
        _count: {
          select: {
            applications: true,
            clientSessions: true,
          },
        },
      },
    });

    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  async updateUserStatus(id: string, status: UserStatus, reason?: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User not found');

    return await prisma.user.update({
      where: { id },
      data: { status },
    });
  }

  async deleteUser(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User not found');

    await prisma.user.delete({ where: { id } });
  }

  async listJobs(filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const where: any = {};
    if (filters.status) where.status = filters.status;

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take: limit,
        include: { company: true },
      }),
      prisma.job.count({ where }),
    ]);

    return { jobs, total };
  }

  async getJobs(params: { page: number; limit: number; status?: string; search?: string }) {
    return this.listJobs(params, params.page, params.limit);
  }

  async updateJobStatus(id: string, status: string) {
    return await prisma.job.update({
      where: { id },
      data: { status: status as any },
    });
  }

  async featureJob(id: string, featured: boolean) {
    return await prisma.job.update({
      where: { id },
      data: { isFeatured: featured },
    });
  }

  async listCompanies(filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const where: any = {};
    if (filters.verified !== undefined) where.isVerified = filters.verified;

    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip,
        take: limit,
      }),
      prisma.company.count({ where }),
    ]);

    return { companies, total };
  }

  async getCompanies(params: { page: number; limit: number; status?: string; search?: string }) {
    return this.listCompanies(params, params.page, params.limit);
  }

  async verifyCompany(id: string, verified: boolean) {
    return await prisma.company.update({
      where: { id },
      data: { isVerified: verified },
    });
  }

  async updateCompanyStatus(id: string, status: string) {
    // The Company model has no free-form status column — the meaningful
    // moderation toggle is verification. Map common statuses onto isVerified
    // so this endpoint actually persists a change instead of no-op'ing.
    const s = (status || '').toUpperCase();
    const isVerified = ['ACTIVE', 'VERIFIED', 'APPROVED'].includes(s);
    return await prisma.company.update({
      where: { id },
      data: { isVerified },
    });
  }

  async getRevenueAnalytics(period: string = '30d') {
    const daysBack = period === '30d' ? 30 : period === '90d' ? 90 : 365;
    const startDate = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000);

    const subscriptions = await prisma.userSubscription.findMany({
      where: { createdAt: { gte: startDate } },
      include: { plan: true },
    });

    const totalRevenue = subscriptions.reduce((sum: number, s: any) => sum + (s.plan?.price || 0), 0);

    return {
      totalRevenue,
      activeSubscriptions: subscriptions.filter((s: any) => s.status === 'ACTIVE').length,
      newSubscriptions: subscriptions.length,
    };
  }

  async getRevenueStats() {
    return this.getRevenueAnalytics();
  }

  async getReports(params: { page: number; limit: number; status?: string }) {
    const { skip } = parsePagination({ page: params.page, limit: params.limit });
    const where: any = {};
    if (params.status) where.status = params.status;

    const [reports, total] = await Promise.all([
      prisma.report.findMany({ where, skip, take: params.limit, orderBy: { createdAt: 'desc' } }),
      prisma.report.count({ where }),
    ]);

    return { reports, total };
  }

  async resolveReport(id: string, action: string, adminId: string) {
    return await prisma.report.update({
      where: { id },
      data: { status: 'RESOLVED' as any, resolution: action, resolvedAt: new Date() },
    });
  }

  async getAuditLogs(params: { page: number; limit: number }) {
    const { skip } = parsePagination({ page: params.page, limit: params.limit });

    const [logs, total] = await Promise.all([
      prisma.adminAuditLog.findMany({ skip, take: params.limit, orderBy: { createdAt: 'desc' } }),
      prisma.adminAuditLog.count(),
    ]);

    return { logs, total };
  }

  async getSubscriptions(params: { page: number; limit: number }) {
    const { skip } = parsePagination({ page: params.page, limit: params.limit });

    const [subscriptions, total] = await Promise.all([
      prisma.userSubscription.findMany({
        skip,
        take: params.limit,
        include: { plan: true, user: { include: { profile: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.userSubscription.count(),
    ]);

    return { subscriptions, total };
  }

  async listDiscountCodes(page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const [codes, total] = await Promise.all([
      prisma.discountCode.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.discountCode.count(),
    ]);

    return { codes, total };
  }

  async createDiscountCode(data: {
    code: string;
    type: string;
    value: number;
    maxUses?: number;
    expiresAt: Date;
  }) {
    return await prisma.discountCode.create({
      data: {
        code: data.code.toUpperCase(),
        type: data.type as any,
        value: data.value,
        maxUses: data.maxUses,
        expiresAt: data.expiresAt,
        isActive: true,
      },
    });
  }

  async updateDiscountCode(id: string, data: any) {
    const updateData: any = {};
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.active !== undefined) updateData.isActive = data.active;
    if (data.expiresAt !== undefined) updateData.expiresAt = data.expiresAt;
    if (data.maxUses !== undefined) updateData.maxUses = data.maxUses;

    return await prisma.discountCode.update({
      where: { id },
      data: updateData,
    });
  }

  async deactivateDiscountCode(id: string) {
    return await prisma.discountCode.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async listCounselorApplications(page: number = 1, limit: number = 20, status?: string) {
    // No CounselorApplication model - return users with counselor role pending approval
    const { skip } = parsePagination({ page, limit });

    const where: any = { role: 'CAREER_COUNSELOR' };
    if (status === 'pending') where.status = 'PENDING_VERIFICATION';
    else if (status === 'approved') where.status = 'ACTIVE';
    else if (status === 'rejected') where.status = 'SUSPENDED';
    else where.status = 'PENDING_VERIFICATION'; // default to pending

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: { profile: true },
      }),
      prisma.user.count({ where }),
    ]);

    return { applications: users, total };
  }

  async approveCounselor(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    await prisma.user.update({
      where: { id: userId },
      data: { status: 'ACTIVE' },
    });

    // Create counselor profile if it doesn't exist
    const existing = await prisma.counselorProfile.findUnique({ where: { userId } });
    if (!existing) {
      await prisma.counselorProfile.create({
        data: {
          userId,
          isApproved: true,
          pricing: {},
        },
      });
    } else {
      await prisma.counselorProfile.update({
        where: { userId },
        data: { isApproved: true },
      });
    }

    return user;
  }

  async rejectCounselor(userId: string, reason: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    return await prisma.user.update({
      where: { id: userId },
      data: { status: 'SUSPENDED' },
    });
  }
}

export const adminService = new AdminService();
export default adminService;
