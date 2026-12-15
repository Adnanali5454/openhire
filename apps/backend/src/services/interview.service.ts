// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import transporter from '../config/email';

export class InterviewService {
  async scheduleInterview(recruiterId: string, data: {
    applicationId: string;
    panelists?: string[];          // optional — defaults to []
    scheduledAt: Date;
    duration?: number;             // alias for durationMinutes
    durationMinutes?: number;
    meetingLink?: string;
    notes?: string;
    title?: string;
    type?: string;
    location?: string;
    prepNotes?: string;
  }) {
    const application = await prisma.application.findUnique({
      where: { id: data.applicationId },
      include: { job: true, user: true },
    });

    if (!application) throw new NotFoundError('Application not found');
    if (application.job.postedById !== recruiterId) {
      throw new ForbiddenError('Cannot schedule interview');
    }

    const panelists = data.panelists || [];  // default to empty array — prevents crash on undefined

    const interview = await prisma.interview.create({
      data: {
        applicationId: data.applicationId,
        jobId: application.job.id,
        candidateId: application.userId,
        title: data.title || null,
        type: (data.type as any) || 'VIDEO',
        scheduledAt: data.scheduledAt,
        durationMinutes: data.durationMinutes ?? data.duration ?? 60,  // schema field is durationMinutes
        meetingLink: data.meetingLink,
        location: data.location,
        notes: data.notes,
        prepNotes: data.prepNotes,
        status: 'SCHEDULED',
        ...(panelists.length > 0 ? {
          panelists: {
            create: panelists.map((uid) => ({
              userId: uid,                             // InterviewPanelist uses userId
            })),
          },
        } : {}),
      },
    });

    // Fire-and-forget email notifications (do NOT await — respond immediately)
    const { getInterviewScheduledTemplate } = require('../utils/email-templates');
    const candidateName = application.user?.profile?.firstName || 'there';
    const jobTitle = application.job?.title || 'the position';
    const companyName = application.job?.company?.name || 'the company';
    const formattedDate = new Date(data.scheduledAt).toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' });
    transporter.sendMail({
      to: application.user.email,
      subject: `Interview Scheduled: ${jobTitle} — ${formattedDate}`,
      html: getInterviewScheduledTemplate(candidateName, jobTitle, companyName, formattedDate, data.meetingLink || '', data.location || ''),
    }).catch(() => {});

    for (const panelistId of panelists) {
      prisma.user.findUnique({ where: { id: panelistId } }).then((panelist) => {
        if (panelist) {
          transporter.sendMail({
            to: panelist.email,
            subject: 'You are scheduled as panelist',
            html: `<p>You are scheduled as panelist for interview on ${data.scheduledAt}</p>`,
          }).catch(() => {});
        }
      }).catch(() => {});
    }

    return interview;
  }

  async listInterviews(userId: string, role: string, filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const where: any = {};

    if (role === 'RECRUITER') {
      const jobs = await prisma.job.findMany({ where: { postedById: userId } });
      where.application = {
        job: { id: { in: jobs.map((j) => j.id) } },
      };
    } else if (role === 'JOB_SEEKER') {
      where.application = {
        userId: userId,  // Application model uses userId
      };
    } else if (role === 'CAREER_COUNSELOR') {
      // Panelist on interviews
      where.panelists = { some: { userId } };
    }

    if (filters.status) {
      // Support comma-separated status values e.g. "SCHEDULED,PENDING"
      const statuses = String(filters.status).split(',').map((s: string) => s.trim());
      where.status = statuses.length === 1 ? statuses[0] : { in: statuses };
    }

    if (filters.date === 'today') {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      where.scheduledAt = { gte: start, lte: end };
    }

    const [interviews, total] = await Promise.all([
      prisma.interview.findMany({
        where,
        skip,
        take: limit,
        include: {
          application: { include: { user: true, job: true } },
          panelists: true,
          feedback: true,
        },
        orderBy: { scheduledAt: 'asc' },
      }),
      prisma.interview.count({ where }),
    ]);

    return { interviews, total };
  }

  async getInterview(id: string, userId: string) {
    const interview = await prisma.interview.findUnique({
      where: { id },
      include: {
        application: { include: { user: true, job: true } },
        panelists: true,
        feedback: true,
      },
    });

    if (!interview) throw new NotFoundError('Interview not found');

    // Check access
    const canAccess =
      interview.application.userId === userId ||
      interview.application.job.postedById === userId ||
      interview.panelists.some((p) => p.userId === userId);  // InterviewPanelist uses userId

    if (!canAccess) {
      throw new ForbiddenError('Cannot access this interview');
    }

    return interview;
  }

  async updateInterview(id: string, userId: string, data: Partial<{
    scheduledAt: Date;
    duration: number;
    meetingLink: string;
    notes: string;
  }>) {
    const interview = await prisma.interview.findUnique({
      where: { id },
      include: { application: { include: { job: true } } },
    });

    if (!interview) throw new NotFoundError('Interview not found');
    if (interview.application.job.postedById !== userId) {
      throw new ForbiddenError('Cannot update interview');
    }

    // Map duration → durationMinutes if provided
    const { duration, ...rest } = data as any;
    const updateData: any = { ...rest };
    if (duration !== undefined) updateData.durationMinutes = duration;

    return await prisma.interview.update({
      where: { id },
      data: updateData,
    });
  }

  async cancelInterview(id: string, userId: string, reason?: string) {
    const interview = await prisma.interview.findUnique({
      where: { id },
      include: { application: { include: { job: true, user: true } } },
    });

    if (!interview) throw new NotFoundError('Interview not found');
    if (interview.application.job.postedById !== userId) {
      throw new ForbiddenError('Cannot cancel interview');
    }

    // Store cancellation reason in dedicated field
    const updated = await prisma.interview.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        ...(reason ? { cancellationReason: reason } : {}),
      },
    });

    // Fire-and-forget
    transporter.sendMail({
      to: interview.application.user.email,
      subject: 'Interview cancelled',
      html: `<p>Your interview has been cancelled. Reason: ${reason || 'N/A'}</p>`,
    }).catch(() => {});

    return updated;
  }

  async updateInterviewStatus(id: string, status: string, userId?: string) {
    const interview = await prisma.interview.findUnique({
      where: { id },
      include: { application: { include: { job: true } } },
    });
    if (!interview) throw new NotFoundError('Interview not found');

    // Authorization: only the job poster or the candidate can update status
    if (userId && interview.application?.job?.postedById !== userId && interview.application?.userId !== userId) {
      throw new ForbiddenError('You do not have permission to update this interview');
    }

    return await prisma.interview.update({
      where: { id },
      data: { status: status as any },
    });
  }

  async addPanelist(interviewId: string, userId: string, panelistUserId: string) {
    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
      include: { application: { include: { job: true } } },
    });

    if (!interview) throw new NotFoundError('Interview not found');
    if (interview.application.job.postedById !== userId) {
      throw new ForbiddenError('Cannot add panelist');
    }

    return await prisma.interviewPanelist.create({
      data: {
        interviewId,
        userId: panelistUserId,  // InterviewPanelist uses userId
      },
    });
  }

  async removePanelist(interviewId: string, userId: string, panelistUserId: string) {
    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
      include: { application: { include: { job: true } } },
    });

    if (!interview) throw new NotFoundError('Interview not found');
    if (interview.application.job.postedById !== userId) {
      throw new ForbiddenError('Cannot remove panelist');
    }

    await prisma.interviewPanelist.delete({
      where: { interviewId_userId: { interviewId, userId: panelistUserId } },  // unique key uses userId
    });
  }

  async submitFeedback(interviewId: string, interviewerId: string, data: {
    rating: number;
    comments: string;
    recommendedAction?: string;
    scores?: any;
    strengths?: string;
    concerns?: string;
    recommendation?: string;
  }) {
    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
      include: { panelists: true, application: { include: { job: true } } },
    });

    if (!interview) throw new NotFoundError('Interview not found');

    // The hiring recruiter (job poster) or any assigned panelist may score.
    const isPanelist = interview.panelists.some((p) => p.userId === interviewerId);  // userId
    const isJobPoster = interview.application?.job?.postedById === interviewerId;
    if (!isPanelist && !isJobPoster) {
      throw new ForbiddenError('Only the hiring recruiter or an assigned panelist can submit feedback');
    }

    // Map incoming fields to schema fields
    const recommendation = data.recommendation || data.recommendedAction || 'HIRE';
    const overallRating = data.rating ?? 3;
    const scores = data.scores || { overallRating };

    return await prisma.interviewFeedback.create({
      data: {
        interviewId,
        interviewerId,
        scores,
        strengths: data.strengths || data.comments || null,
        concerns: data.concerns || null,
        recommendation: recommendation as any,
        overallRating,
      },
    });
  }

  async getInterviewFeedback(interviewId: string, userId: string) {
    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        application: { include: { job: true, user: true } },
        feedback: true,
      },
    });

    if (!interview) throw new NotFoundError('Interview not found');

    const canAccess =
      interview.application.userId === userId || interview.application.job.postedById === userId;

    if (!canAccess) {
      throw new ForbiddenError('Cannot access feedback');
    }

    return interview.feedback;
  }
}

export const interviewService = new InterviewService();
