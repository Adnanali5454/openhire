// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export class AnalyticsService {
  async getJobSeekerDashboard(userId: string) {
    const [applications, profileViews] = await Promise.all([
      prisma.application.groupBy({
        by: ['status'],
        where: { userId },
        _count: true,
      }),
      prisma.profileView.count({
        where: {
          viewedUserId: userId,
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
      }),
    ]);

    const applicationsByStatus: Record<string, number> = {};
    for (const app of applications) {
      applicationsByStatus[app.status] = app._count;
    }

    const totalApplications = applications.reduce((sum: number, a: any) => sum + a._count, 0);
    const responseRate = totalApplications > 0
      ? ((applicationsByStatus['REJECTED'] || 0) + (applicationsByStatus['ACCEPTED'] || 0)) / totalApplications
      : 0;

    return {
      totalApplications,
      applicationsByStatus,
      profileViews,
      responseRate: Math.round(responseRate * 100),
    };
  }

  async getRecruiterDashboard(userId: string) {
    // Include CLOSED jobs so historical hires/offers are still counted
    const jobs = await prisma.job.findMany({
      where: { postedById: userId },
      select: { id: true },
    });
    const jobIds = jobs.map((j: any) => j.id);

    const [activeJobs, upcomingInterviews, apps, offers, pastInterviews] = await Promise.all([
      prisma.job.count({ where: { postedById: userId, status: 'PUBLISHED' } }),
      prisma.interview.count({
        where: { jobId: { in: jobIds }, scheduledAt: { gte: new Date() }, status: { not: 'CANCELLED' } },
      }),
      prisma.application.findMany({
        where: { jobId: { in: jobIds } },
        select: { id: true, status: true, userId: true, appliedAt: true, updatedAt: true },
      }),
      prisma.offer.findMany({ where: { jobId: { in: jobIds } }, select: { status: true } }),
      prisma.interview.findMany({
        where: { jobId: { in: jobIds }, scheduledAt: { lt: new Date() }, status: { not: 'CANCELLED' } },
        select: {
          id: true,
          title: true,
          feedback: { select: { id: true } },
          application: { select: { user: { select: { profile: { select: { firstName: true, lastName: true } } } } } },
        },
        orderBy: { scheduledAt: 'asc' },
      }),
    ]);

    const totalApplications = apps.length;
    const totalCandidates = new Set(apps.map((a: any) => a.userId)).size;

    // Pipeline / status breakdown
    const pipeline: Record<string, number> = {};
    for (const a of apps) pipeline[a.status] = (pipeline[a.status] || 0) + 1;

    // Average time-to-hire (days), using status history when available
    const hiredApps = apps.filter((a: any) => a.status === 'HIRED' || a.status === 'OFFER_ACCEPTED');
    let averageTimeToHire = 0;
    if (hiredApps.length) {
      const histories = await prisma.applicationStatusHistory.findMany({
        where: { applicationId: { in: hiredApps.map((a: any) => a.id) }, status: { in: ['HIRED', 'OFFER_ACCEPTED'] } },
        select: { applicationId: true, createdAt: true },
        orderBy: { createdAt: 'asc' },
      });
      const hiredAt: Record<string, Date> = {};
      for (const h of histories) if (!hiredAt[h.applicationId]) hiredAt[h.applicationId] = h.createdAt;
      const totalDays = hiredApps.reduce((sum: number, a: any) => {
        const end = hiredAt[a.id] ?? a.updatedAt;
        return sum + Math.max(0, (new Date(end).getTime() - new Date(a.appliedAt).getTime()) / 86_400_000);
      }, 0);
      averageTimeToHire = Math.round((totalDays / hiredApps.length) * 10) / 10;
    }

    // Offers
    const offersExtended = offers.filter((o: any) => !['DRAFT', 'WITHDRAWN'].includes(o.status)).length;
    const offersAccepted = offers.filter((o: any) => o.status === 'ACCEPTED').length;
    const offersDeclined = offers.filter((o: any) => o.status === 'DECLINED').length;
    const decided = offersAccepted + offersDeclined;
    const offerAcceptRate = decided > 0
      ? Math.round((offersAccepted / decided) * 100)
      : (offersExtended > 0 ? Math.round((offersAccepted / offersExtended) * 100) : 0);

    // Interview feedback still outstanding
    const pendingFeedback = pastInterviews
      .filter((i: any) => (i.feedback?.length ?? 0) === 0)
      .map((i: any) => ({ id: i.id, interviewId: i.id, stage: i.title, candidate: i.application?.user?.profile ?? null }));

    return {
      activeJobs,
      totalApplications,
      totalCandidates,
      upcomingInterviews,
      pipeline,
      applicationsByStatus: pipeline, // alias consumed by the analytics funnel
      averageTimeToHire,
      timeToHire: averageTimeToHire,
      offersExtended,
      offersAccepted,
      offersDeclined,
      offerAcceptRate,
      pendingFeedback,
    };
  }

  async getCompanyDashboard(companyId: string, userId: string) {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: { members: true },
    });

    if (!company || !company.members.some((m: any) => m.userId === userId)) {
      throw new NotFoundError('Not authorized');
    }

    const jobs = await prisma.job.findMany({
      where: { companyId },
      select: { id: true },
    });

    const jobIds = jobs.map((j: any) => j.id);

    const [totalJobs, totalApplications, activeJobs] = await Promise.all([
      prisma.job.count({ where: { companyId } }),
      prisma.application.count({
        where: { jobId: { in: jobIds } },
      }),
      prisma.job.count({
        where: { companyId, status: 'PUBLISHED' },
      }),
    ]);

    return {
      totalJobs,
      totalApplications,
      activeJobs,
      members: company.members.length,
    };
  }

  async getCounselorDashboard(userId: string) {
    const counselorProfile = await prisma.counselorProfile.findUnique({
      where: { userId },
    });

    const [sessions, reviews] = await Promise.all([
      prisma.counselingSession.groupBy({
        by: ['status'],
        where: { counselorId: counselorProfile?.id || '' },
        _count: true,
      }),
      prisma.counselorReview.findMany({
        where: { counselorId: counselorProfile?.id || '' },
        select: { rating: true },
      }),
    ]);

    const sessionsByStatus: Record<string, number> = {};
    for (const session of sessions) {
      sessionsByStatus[session.status] = session._count;
    }

    const completedCount = await prisma.counselingSession.count({
      where: {
        counselorId: counselorProfile?.id || '',
        status: 'COMPLETED',
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    });

    const pricing = (counselorProfile?.pricing as any) || {};
    const avgPrice = Object.values(pricing).length > 0
      ? (Object.values(pricing) as number[]).reduce((a, b) => a + b, 0) / Object.values(pricing).length
      : 0;
    const monthlyEarnings = completedCount * avgPrice;

    const avgRating = reviews.length > 0
      ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length
      : 0;

    return {
      sessionsByStatus,
      monthlyEarnings,
      completedSessions: completedCount,
      averageRating: Math.round(avgRating * 10) / 10,
    };
  }

  async getProfileViews(userId: string) {
    return prisma.profileView.count({
      where: { viewedUserId: userId },
    });
  }

  async getJobViews(jobId: string, userId: string) {
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundError('Job not found');
    if (job.postedById !== userId) throw new ForbiddenError('Not authorized');
    return prisma.jobView.count({ where: { jobId } });
  }

  async getApplicationStats(userId: string) {
    return this.getJobSeekerDashboard(userId);
  }

  async getRecruiterStats(userId: string) {
    return this.getRecruiterDashboard(userId);
  }

  async trackEvent(event: string, entityId: string, userId?: string) {
    console.log('Event tracked:', { event, entityId, userId });
  }
}

export const analyticsService = new AnalyticsService();
export default analyticsService;
