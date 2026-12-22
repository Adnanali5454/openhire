// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import transporter from '../config/email';
import env from '../config/env';

export class OfferService {
  async createOffer(recruiterId: string, applicationId: string, data: {
    jobTitle?: string;
    title?: string;
    salary: number;
    benefits?: any;
    startDate?: Date;
    expiresAt?: Date;
    notes?: string;
    conditions?: string;
    letterContent?: string;
    currency?: string;
  }) {
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true },
    });

    if (!application) throw new NotFoundError('Application not found');
    if (application.job.postedById !== recruiterId) {
      throw new ForbiddenError('Cannot create offer');
    }

    // Check if an offer already exists for this application (unique constraint)
    const existingOffer = await prisma.offer.findUnique({ where: { applicationId } });
    if (existingOffer) {
      // Return existing offer rather than crashing with unique constraint violation
      return existingOffer;
    }

    const offer = await prisma.offer.create({
      data: {
        applicationId,
        jobId: application.job.id,
        candidateId: application.userId,         // required field
        title: data.title || data.jobTitle || application.job.title,
        salary: data.salary,
        currency: data.currency || 'USD',
        benefits: data.benefits ?? undefined,
        startDate: data.startDate,
        expiresAt: data.expiresAt,
        conditions: data.conditions || data.notes || null,
        letterContent: data.letterContent || null,
        status: 'DRAFT',
      },
    });

    return offer;
  }

  async listOffers(userId: string, role: string, page: number = 1, limit: number = 20, statusFilter?: string) {
    const { skip } = parsePagination({ page, limit });

    const where: any = {};

    if (role === 'RECRUITER') {
      const jobs = await prisma.job.findMany({ where: { postedById: userId } });
      where.jobId = { in: jobs.map((j) => j.id) };
    } else if (role !== 'ADMIN') {
      where.candidateId = userId;              // everyone else sees only offers made to them
    }

    if (statusFilter) {
      const statuses = statusFilter.split(',').map((s: string) => s.trim());
      where.status = statuses.length === 1 ? statuses[0] : { in: statuses };
    }

    const [offers, total] = await Promise.all([
      prisma.offer.findMany({
        where,
        skip,
        take: limit,
        include: {
          application: { include: { user: true, job: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.offer.count({ where }),
    ]);

    return { offers, total };
  }

  async getOffer(id: string, userId: string) {
    const offer = await prisma.offer.findUnique({
      where: { id },
      include: {
        application: { include: { user: true, job: true } },
      },
    });

    if (!offer) throw new NotFoundError('Offer not found');

    const canAccess =
      offer.candidateId === userId || offer.application.job.postedById === userId;

    if (!canAccess) {
      throw new ForbiddenError('Cannot access offer');
    }

    return offer;
  }

  async updateOffer(id: string, recruiterId: string, data: Partial<{
    title: string;
    jobTitle: string;
    salary: number;
    benefits: any;
    startDate: Date;
    notes: string;
    conditions: string;
  }>) {
    const offer = await prisma.offer.findUnique({
      where: { id },
      include: { application: { include: { job: true } } },
    });

    if (!offer) throw new NotFoundError('Offer not found');
    if (offer.application.job.postedById !== recruiterId) {
      throw new ForbiddenError('Cannot update offer');
    }

    // Map jobTitle → title, notes → conditions
    const { jobTitle, notes, ...rest } = data as any;
    const updateData: any = { ...rest };
    if (jobTitle && !updateData.title) updateData.title = jobTitle;
    if (notes && !updateData.conditions) updateData.conditions = notes;

    return await prisma.offer.update({
      where: { id },
      data: updateData,
    });
  }

  async sendOffer(id: string, recruiterId: string) {
    const offer = await prisma.offer.findUnique({
      where: { id },
      include: { application: { include: { user: true, job: true } } },
    });

    if (!offer) throw new NotFoundError('Offer not found');
    if (offer.application.job.postedById !== recruiterId) {
      throw new ForbiddenError('Cannot send offer');
    }

    const updated = await prisma.offer.update({
      where: { id },
      data: { status: 'SENT' },
    });

    // Fire-and-forget
    const { getOfferReceivedTemplate } = require('../utils/email-templates');
    const candidateName = offer.application?.user?.profile?.firstName || 'there';
    const jobTitle = offer.title || offer.application?.job?.title || 'the position';
    const companyName = offer.application?.job?.company?.name || 'the company';
    const salary = offer.salary ? `$${Number(offer.salary).toLocaleString()}` : 'Competitive';
    transporter.sendMail({
      to: offer.application.user.email,
      subject: `Job Offer: ${jobTitle} — ${companyName}`,
      html: getOfferReceivedTemplate(candidateName, jobTitle, companyName, salary, env.CLIENT_BASE_URL),
    }).catch(() => {});

    return updated;
  }

  async respondToOffer(id: string, candidateId: string, response: string, counterData?: Partial<{
    salary: number;
    startDate: Date;
    note: string;
  }>) {
    const offer = await prisma.offer.findUnique({
      where: { id },
      include: { application: { include: { job: true, user: true } } },
    });

    if (!offer) throw new NotFoundError('Offer not found');
    if (offer.candidateId !== candidateId) {
      throw new ForbiddenError('Cannot respond to this offer');
    }

    let status = (response === 'REJECTED' ? 'DECLINED' : response) as any;
    const updateData: any = {
      status,
      respondedAt: new Date(),
    };

    if (response === 'COUNTER_OFFERED' && counterData) {
      if (counterData.salary !== undefined) updateData.counterAmount = counterData.salary;
      if (counterData.note) updateData.counterNote = counterData.note;
    }

    const updated = await prisma.offer.update({
      where: { id },
      data: updateData,
    });

    // Fire-and-forget recruiter notification
    prisma.user.findUnique({ where: { id: offer.application.job.postedById } }).then((recruiter) => {
      if (recruiter) {
        transporter.sendMail({
          to: recruiter.email,
          subject: `Offer response: ${response}`,
          html: `<p>Candidate responded to offer with: ${response}</p>`,
        }).catch(() => {});
      }
    }).catch(() => {});

    return updated;
  }

  async withdrawOffer(id: string, recruiterId: string) {
    const offer = await prisma.offer.findUnique({
      where: { id },
      include: { application: { include: { user: true, job: true } } },
    });

    if (!offer) throw new NotFoundError('Offer not found');
    if (offer.application.job.postedById !== recruiterId) {
      throw new ForbiddenError('Cannot withdraw offer');
    }

    const updated = await prisma.offer.update({
      where: { id },
      data: { status: 'WITHDRAWN' },
    });

    // Fire-and-forget
    transporter.sendMail({
      to: offer.application.user.email,
      subject: 'Offer withdrawn',
      html: `<p>The job offer has been withdrawn</p>`,
    }).catch(() => {});

    return updated;
  }
}

export const offerService = new OfferService();
