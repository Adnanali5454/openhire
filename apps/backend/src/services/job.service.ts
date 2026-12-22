// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError, ConflictError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import { generateSlug as createSlug } from '../utils/slug';
import { subscriptionService } from './subscription.service';

export class JobService {
  async createJob(recruiterId: string, data: {
    title: string;
    description: string;
    companyId?: string;
    jobType: string;
    salaryMin?: number;
    salaryMax?: number;
    location?: string;
    deadline?: Date;
    [key: string]: any;
  }) {
    // Check active job limit by tier
    await this.enforceJobLimit(recruiterId);

    // Resolve companyId — use provided, or find recruiter's company, or create a default one
    let companyId = data.companyId;
    if (!companyId) {
      const membership = await prisma.companyMember.findFirst({
        where: { userId: recruiterId },
        select: { companyId: true },
      });
      if (membership) {
        companyId = membership.companyId;
      } else {
        // Create a placeholder company for the recruiter
        const recruiter = await prisma.user.findUnique({
          where: { id: recruiterId },
          include: { profile: true },
        });
        const companyName = recruiter?.profile
          ? `${recruiter.profile.firstName} ${recruiter.profile.lastName}'s Company`
          : 'My Company';
        const company = await prisma.company.create({
          data: {
            name: companyName,
            slug: `company-${recruiterId.slice(-8)}-${Date.now()}`,
            members: { create: { userId: recruiterId, role: 'ADMIN' } },
          },
        });
        companyId = company.id;
      }
    }

    const slug = createSlug(data.title);
    const existingSlug = await prisma.job.findFirst({ where: { slug } });
    const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug;

    // Map frontend field names to schema field names
    const {
      companyId: _cid, jobType, salaryMin, salaryMax, location, deadline,
      title, description, locationType, experienceLevel, department,
      requirements, responsibilities, benefits, skills, screeningQuestions, ...rest
    } = data as any;

    // Map frontend lowercase values to Prisma enum values
    const jobTypeMap: Record<string, string> = {
      'full-time': 'FULL_TIME', 'part-time': 'PART_TIME',
      contract: 'CONTRACT', internship: 'INTERNSHIP', freelance: 'FREELANCE',
    };
    const locationTypeMap: Record<string, string> = {
      remote: 'REMOTE', hybrid: 'HYBRID', onsite: 'ON_SITE', 'on-site': 'ON_SITE',
    };
    const experienceLevelMap: Record<string, string> = {
      entry: 'ENTRY', junior: 'JUNIOR', mid: 'MID', senior: 'SENIOR', lead: 'LEAD',
    };

    const resolvedJobType = jobTypeMap[jobType?.toLowerCase()] || jobType?.toUpperCase() || 'FULL_TIME';
    const resolvedLocationType = locationTypeMap[locationType?.toLowerCase()] || locationType?.toUpperCase();
    const resolvedExperienceLevel = experienceLevelMap[experienceLevel?.toLowerCase()] || experienceLevel?.toUpperCase();

    const job = await prisma.job.create({
      data: {
        slug: finalSlug,
        title,
        description,
        companyId,
        postedById: recruiterId,
        jobType: resolvedJobType as any,
        salaryMin,
        salaryMax,
        location,
        deadline,
        status: 'DRAFT',
        ...(resolvedLocationType ? { locationType: resolvedLocationType as any } : {}),
        ...(resolvedExperienceLevel ? { experienceLevel: resolvedExperienceLevel as any } : {}),
        ...(department ? { department } : {}),
        ...(requirements ? { requirements: Array.isArray(requirements) ? requirements.join('\n') : requirements } : {}),
        ...(responsibilities ? { responsibilities: Array.isArray(responsibilities) ? responsibilities.join('\n') : responsibilities } : {}),
        ...(benefits ? { benefits: Array.isArray(benefits) ? benefits.join('\n') : benefits } : {}),
        ...(skills && Array.isArray(skills) ? { skills } : {}),
        ...(screeningQuestions ? { screeningQuestions } : {}),
      },
    });

    return job;
  }

  async updateJob(id: string, userId: string, data: Partial<any>) {
    const job = await prisma.job.findUnique({ where: { id } });

    if (!job || job.postedById !== userId) {
      throw new ForbiddenError('Cannot update this job');
    }

    // Sanitize array fields to strings for Prisma schema compatibility
    const sanitized = { ...data };
    if (sanitized.requirements && Array.isArray(sanitized.requirements)) {
      sanitized.requirements = sanitized.requirements.join('\n');
    }
    if (sanitized.responsibilities && Array.isArray(sanitized.responsibilities)) {
      sanitized.responsibilities = sanitized.responsibilities.join('\n');
    }
    if (sanitized.benefits && Array.isArray(sanitized.benefits)) {
      sanitized.benefits = sanitized.benefits.join('\n');
    }

    return await prisma.job.update({
      where: { id },
      data: sanitized,
    });
  }

  async deleteJob(id: string, userId: string) {
    const job = await prisma.job.findUnique({ where: { id } });

    if (!job || job.postedById !== userId) {
      throw new ForbiddenError('Cannot delete this job');
    }

    await prisma.job.delete({ where: { id } });
  }

  async publishJob(id: string, userId: string) {
    const job = await prisma.job.findUnique({ where: { id } });

    if (!job || job.postedById !== userId) {
      throw new ForbiddenError('Cannot publish this job');
    }

    return await prisma.job.update({
      where: { id },
      data: { status: 'PUBLISHED' },
    });
  }

  async pauseJob(id: string, userId: string) {
    const job = await prisma.job.findUnique({ where: { id } });

    if (!job || job.postedById !== userId) {
      throw new ForbiddenError('Cannot pause this job');
    }

    return await prisma.job.update({
      where: { id },
      data: { status: 'PAUSED' },
    });
  }

  async closeJob(id: string, userId: string) {
    const job = await prisma.job.findUnique({ where: { id } });

    if (!job || job.postedById !== userId) {
      throw new ForbiddenError('Cannot close this job');
    }

    return await prisma.job.update({
      where: { id },
      data: { status: 'CLOSED' },
    });
  }

  async duplicateJob(id: string, userId: string) {
    const job = await prisma.job.findUnique({ where: { id } });

    if (!job || job.postedById !== userId) {
      throw new ForbiddenError('Cannot duplicate this job');
    }

    const slug = `${job.slug}-copy-${Date.now()}`;

    const duplicate = await prisma.job.create({
      data: {
        slug,
        title: `${job.title} (Copy)`,
        description: job.description,
        companyId: job.companyId,
        postedById: job.postedById,
        jobType: job.jobType,
        locationType: job.locationType,
        experienceLevel: job.experienceLevel,
        educationLevel: job.educationLevel,
        department: job.department,
        requirements: job.requirements,
        responsibilities: job.responsibilities,
        benefits: job.benefits,
        skills: job.skills,
        screeningQuestions: job.screeningQuestions ?? undefined,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        currency: job.currency,
        location: job.location,
        city: job.city,
        state: job.state,
        country: job.country,
        isFeatured: false,
        isUrgent: false,
        status: 'DRAFT',
      },
    });

    return duplicate;
  }

  async getJob(slugOrId: string, includeInternal: boolean = false) {
    const job = await prisma.job.findFirst({
      where: {
        OR: [{ id: slugOrId }, { slug: slugOrId }],
      },
      include: {
        company: true,
      },
    });

    if (!job) throw new NotFoundError('Job not found');

    // Increment view count
    if (!includeInternal) {
      await prisma.job.update({
        where: { id: job.id },
        data: { viewCount: { increment: 1 } },
      });

      // Log job view
      await prisma.jobView.create({
        data: {
          jobId: job.id,
        },
      });
    }

    return job;
  }

  async listJobs(filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const where: any = { status: 'PUBLISHED' };

    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.jobType) {
      where.jobType = filters.jobType;
    }

    if (filters.location) {
      where.location = { contains: filters.location, mode: 'insensitive' };
    }

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take: limit,
        include: { company: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.job.count({ where }),
    ]);

    return { jobs, total };
  }

  async searchJobs(query: string, filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const where: any = { status: 'PUBLISHED' };

    if (query && query !== 'undefined') {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (filters.jobType) {
      where.jobType = filters.jobType;
    }

    if (filters.location) {
      where.location = { contains: filters.location, mode: 'insensitive' };
    }

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take: limit,
        include: { company: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.job.count({ where }),
    ]);

    return { jobs, total };
  }

  async getSimilarJobs(slugOrId: string, limit: number = 5) {
    const job = await prisma.job.findFirst({ where: { OR: [{ id: slugOrId }, { slug: slugOrId }] } });

    if (!job) throw new NotFoundError('Job not found');

    const similar = await prisma.job.findMany({
      where: {
        status: 'PUBLISHED',
        id: { not: job.id },
        jobType: job.jobType,
      },
      include: { company: { select: { id: true, name: true, slug: true, logo: true } } },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return similar;
  }

  async getJobApplicants(jobId: string, userId: string, filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const job = await prisma.job.findUnique({ where: { id: jobId } });

    if (!job || job.postedById !== userId) {
      throw new ForbiddenError('Cannot access applicants');
    }

    const where: any = { jobId };

    if (filters.status) {
      where.status = filters.status;
    }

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

  async getJobAnalytics(jobId: string, userId: string) {
    const job = await prisma.job.findUnique({ where: { id: jobId } });

    if (!job || job.postedById !== userId) {
      throw new ForbiddenError('Cannot access analytics');
    }

    const [totalApplications, views, saved] = await Promise.all([
      prisma.application.count({ where: { jobId } }),
      prisma.jobView.count({ where: { jobId } }),
      prisma.savedJob.count({ where: { jobId } }),
    ]);

    const applicationsByStatus = await prisma.application.groupBy({
      by: ['status'],
      where: { jobId },
      _count: true,
    });

    return {
      totalApplications,
      views,
      saved,
      applicationsByStatus: applicationsByStatus.reduce((acc: any, item: any) => {
        acc[item.status] = item._count;
        return acc;
      }, {}),
    };
  }

  async saveJob(userId: string, jobId: string) {
    const existing = await prisma.savedJob.findUnique({
      where: { userId_jobId: { userId, jobId } },
    });

    if (existing) {
      throw new ConflictError('Job already saved');
    }

    return await prisma.savedJob.create({
      data: { userId, jobId },
    });
  }

  async unsaveJob(userId: string, jobId: string) {
    await prisma.savedJob.delete({
      where: { userId_jobId: { userId, jobId } },
    });
  }

  async getSavedJobs(userId: string, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const [saves, total] = await Promise.all([
      prisma.savedJob.findMany({
        where: { userId },
        skip,
        take: limit,
        include: { job: { include: { company: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.savedJob.count({ where: { userId } }),
    ]);

    return {
      jobs: saves.map((s) => s.job),
      total,
    };
  }

  async enforceJobLimit(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: { include: { plan: true } } },
    });

    if (!user) throw new NotFoundError('User not found');

    const limits = await subscriptionService.getFeatureLimits(userId);
    const activeJobs = await prisma.job.count({
      where: { postedById: userId, status: { in: ['PUBLISHED', 'PAUSED'] } },
    });

    if (activeJobs >= limits.activeJobs) {
      throw new ConflictError(`Active job limit reached: ${limits.activeJobs}`);
    }
  }
}

export const jobService = new JobService();
