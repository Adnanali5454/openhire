// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError, ConflictError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import { subscriptionService } from './subscription.service';
import transporter from '../config/email';
import env from '../config/env';

export class ApplicationService {
  async applyForJob(userId: string, jobId: string, data: {
    resume?: string;
    coverLetter?: string;
    customAnswers?: Record<string, string>;
    screeningAnswers?: Record<string, string>;
    resumeId?: string;
  }) {
    const [job, user] = await Promise.all([
      prisma.job.findUnique({ where: { id: jobId } }),
      prisma.user.findUnique({
        where: { id: userId },
        include: { subscription: { include: { plan: true } } },
      }),
    ]);

    if (!job) throw new NotFoundError('Job not found');
    if (!user) throw new NotFoundError('User not found');

    // Check duplicate using the correct unique constraint @@unique([jobId, userId])
    const existing = await prisma.application.findFirst({
      where: { jobId, userId },
    });

    if (existing) {
      throw new ConflictError('Already applied to this job');
    }

    // Check monthly limit
    const limits = await subscriptionService.getFeatureLimits(userId);
    const thisMonth = await prisma.application.count({
      where: {
        userId,
        appliedAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    });

    if (thisMonth >= limits.applicationsPerMonth) {
      throw new ConflictError(`Monthly application limit reached: ${limits.applicationsPerMonth}`);
    }

    const application = await prisma.application.create({
      data: {
        jobId,
        userId,
        coverLetter: data.coverLetter,
        screeningAnswers: data.screeningAnswers ?? data.customAnswers,
        resumeId: data.resumeId,
        status: 'APPLIED',
      },
    });

    // Create initial status history
    await prisma.applicationStatusHistory.create({
      data: {
        applicationId: application.id,
        status: 'APPLIED',
      },
    });

    // Increment job application counter
    await prisma.job.update({
      where: { id: jobId },
      data: { applicationCount: { increment: 1 } },
    }).catch(() => {}); // non-fatal

    // Notify recruiter
    const recruiter = await prisma.user.findUnique({
      where: { id: job.postedById },
      include: { profile: true },
    });

    if (recruiter) {
      prisma.userProfile.findUnique({ where: { userId } }).then((profile) => {
        const { getApplicationReceivedTemplate } = require('../utils/email-templates');
        const candidateName = profile?.firstName ? `${profile.firstName} ${profile.lastName || ''}`.trim() : 'A candidate';
        const companyName = job.company?.name || 'your company';
        transporter.sendMail({
          to: recruiter.email,
          subject: `New application for ${job.title}`,
          html: getApplicationReceivedTemplate(candidateName, job.title, companyName),
        }).catch(() => {});
      }).catch(() => {});
    }

    // Create in-app notification for the recruiter
    try {
      const jobForNotif = await prisma.job.findUnique({ where: { id: jobId }, select: { postedById: true, title: true } });
      if (jobForNotif?.postedById) {
        await prisma.notification.create({
          data: {
            userId: jobForNotif.postedById,
            type: 'APPLICATION_RECEIVED',
            title: 'New Application',
            message: `New application received for ${jobForNotif.title}.`,
            isRead: false,
          },
        });
      }
    } catch (e) {
      console.error('Failed to create notification:', e);
    }

    return application;
  }

  async getUserApplications(userId: string, filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const where: any = { userId };
    if (filters.status) where.status = filters.status;

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limit,
        include: {
          job: { include: { company: true } },
          statusHistory: true,
        },
        orderBy: { appliedAt: 'desc' },
      }),
      prisma.application.count({ where }),
    ]);

    return { applications, total };
  }

  async getJobApplications(jobId: string, recruiterId: string, filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const job = await prisma.job.findUnique({ where: { id: jobId } });

    if (!job || job.postedById !== recruiterId) {
      throw new ForbiddenError('Cannot access applications');
    }

    const where: any = { jobId };
    if (filters.status) where.status = filters.status;

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: { include: { profile: true } },
          statusHistory: true,
        },
        orderBy: { appliedAt: 'desc' },
      }),
      prisma.application.count({ where }),
    ]);

    return { applications, total };
  }

  async getRecruiterApplications(recruiterId: string, filters: any, page: number = 1, limit: number = 50) {
    const { skip } = parsePagination({ page, limit });

    // Only return applications for jobs posted by this recruiter
    const where: any = {
      job: { postedById: recruiterId },
    };
    if (filters.status) where.status = filters.status;
    if (filters.jobId) where.jobId = filters.jobId;
    if (filters.search) {
      const q = String(filters.search);
      (where as any).OR = [
        { user: { profile: { firstName: { contains: q, mode: 'insensitive' } } } },
        { user: { profile: { lastName: { contains: q, mode: 'insensitive' } } } },
        { job: { title: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: { include: { profile: true } },
          job: { select: { id: true, title: true, slug: true } },
          statusHistory: true,
        },
        orderBy: { appliedAt: 'desc' },
      }),
      prisma.application.count({ where }),
    ]);

    return { applications, total, page, limit };
  }

  async getApplicationById(id: string, userId: string) {
    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        user: { include: { profile: true } },
        job: { include: { company: true } },
        statusHistory: true,
      },
    });

    if (!application) throw new NotFoundError('Application not found');

    // Check access
    if (application.userId !== userId && application.job.postedById !== userId) {
      throw new ForbiddenError('Cannot access this application');
    }

    return application;
  }

  async updateStatus(id: string, status: string, recruiterId: string, note?: string) {
    const application = await prisma.application.findUnique({
      where: { id },
      include: { job: true, user: true },
    });

    if (!application) throw new NotFoundError('Application not found');
    if (application.job.postedById !== recruiterId) {
      throw new ForbiddenError('Cannot update this application');
    }

    const updated = await prisma.application.update({
      where: { id },
      data: { status: status as any },
    });

    // Create status history
    await prisma.applicationStatusHistory.create({
      data: {
        applicationId: id,
        status: status as any,
        note,
      },
    });

    // Notify candidate (fire-and-forget)
    if (application.user && status !== 'APPLIED') {
      const { getApplicationStatusTemplate } = require('../utils/email-templates');
      const candidateName = application.user.profile?.firstName || 'there';
      const jobTitle = application.job?.title || 'the position';
      const companyName = application.job?.company?.name || 'the company';
      transporter.sendMail({
        to: application.user.email,
        subject: `Application Update: ${status.replace(/_/g, ' ')} — ${jobTitle}`,
        html: getApplicationStatusTemplate(candidateName, jobTitle, companyName, status, env.CLIENT_BASE_URL),
      }).catch(() => {});
    }

    // Create in-app notification for the candidate
    try {
      await prisma.notification.create({
        data: {
          userId: application.userId,
          type: 'APPLICATION_STATUS_CHANGED',
          title: 'Application Update',
          message: `Your application status has been updated to ${status.replace(/_/g, ' ').toLowerCase()}.`,
          isRead: false,
        },
      });
    } catch (e) {
      // Don't fail the status update if notification fails
      console.error('Failed to create notification:', e);
    }

    return updated;
  }

  async updateNotes(id: string, recruiterId: string, notes: string) {
    const application = await prisma.application.findUnique({
      where: { id },
      include: { job: true },
    });

    if (!application) throw new NotFoundError('Application not found');
    if (application.job.postedById !== recruiterId) {
      throw new ForbiddenError('Cannot update notes');
    }

    return await prisma.application.update({
      where: { id },
      data: { recruiterNotes: notes },
    });
  }

  async withdraw(id: string, userId: string) {
    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) throw new NotFoundError('Application not found');
    if (application.userId !== userId) {
      throw new ForbiddenError('Cannot withdraw this application');
    }

    return await prisma.application.update({
      where: { id },
      data: { status: 'WITHDRAWN' },
    });
  }

  async toggleShortlist(id: string, recruiterId: string) {
    const application = await prisma.application.findUnique({
      where: { id },
      include: { job: true },
    });

    if (!application) throw new NotFoundError('Application not found');
    if (application.job.postedById !== recruiterId) {
      throw new ForbiddenError('Cannot shortlist this application');
    }

    return await prisma.application.update({
      where: { id },
      data: { isShortlisted: !application.isShortlisted },
    });
  }

  async bulkUpdateStatus(applicationIds: string[], recruiterId: string, status: string, note?: string) {
    if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
      return { count: 0 };
    }

    const applications = await prisma.application.findMany({
      where: { id: { in: applicationIds } },
      include: { job: true },
    });

    if (applications.length === 0) {
      return { count: 0 };
    }

    // Filter to only apps the recruiter actually owns; skip others silently
    const ownedIds = applications
      .filter((app) => app.job?.postedById === recruiterId)
      .map((app) => app.id);

    if (ownedIds.length === 0) {
      throw new ForbiddenError('Cannot update these applications');
    }

    const updated = await prisma.application.updateMany({
      where: { id: { in: ownedIds } },
      data: { status: status as any },
    });

    for (const appId of ownedIds) {
      await prisma.applicationStatusHistory.create({
        data: {
          applicationId: appId,
          status: status as any,
          note,
        },
      }).catch(() => { /* ignore history failure */ });
    }

    return updated;
  }

  async getApplicationTimeline(id: string, userId: string) {
    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        statusHistory: { orderBy: { createdAt: 'asc' } },
        job: true,
      },
    });

    if (!application) throw new NotFoundError('Application not found');

    if (application.userId !== userId && application.job.postedById !== userId) {
      throw new ForbiddenError('Cannot access timeline');
    }

    return application.statusHistory;
  }

  async exportCsv(recruiterId: string, jobId?: string): Promise<string> {
    // Find recruiter's company membership
    const companyMember = await prisma.companyMember.findFirst({
      where: { userId: recruiterId },
      select: { companyId: true },
    });

    // Build query: jobs posted by this recruiter, or jobs in recruiter's company
    const where: any = {};
    if (jobId) {
      where.jobId = jobId;
      where.job = { postedById: recruiterId };
    } else if (companyMember) {
      where.job = { companyId: companyMember.companyId };
    } else {
      where.job = { postedById: recruiterId };
    }

    const applications = await prisma.application.findMany({
      where,
      include: {
        user: { include: { profile: true } },
        job: { select: { title: true } },
      },
      orderBy: { appliedAt: 'desc' },
    });

    // Build CSV
    const header = 'Name,Email,Job Title,Status,Applied Date,Location';
    const rows = applications.map((app: any) => {
      const profile = app.user?.profile;
      const name = profile
        ? `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim()
        : '';
      const email = app.user?.email ?? '';
      const jobTitle = app.job?.title ?? '';
      const status = app.status ?? '';
      const appliedDate = app.appliedAt
        ? new Date(app.appliedAt).toISOString().split('T')[0]
        : '';
      const location = profile?.location ?? '';

      // Escape CSV fields
      const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
      return [esc(name), esc(email), esc(jobTitle), esc(status), esc(appliedDate), esc(location)].join(',');
    });

    return [header, ...rows].join('\n');
  }

  async enforceApplicationLimit(userId: string) {
    const limits = await subscriptionService.getFeatureLimits(userId);
    const thisMonth = await prisma.application.count({
      where: {
        userId,
        appliedAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    });

    return thisMonth < limits.applicationsPerMonth;
  }
}

export const applicationService = new ApplicationService();
export default applicationService;
