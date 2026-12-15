// @ts-nocheck
import prisma from '../config/database';
import { parsePagination } from '../utils/pagination';

export class SearchService {
  async searchJobs(query: string, filters: any, userId?: string, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const where: any = { status: 'PUBLISHED' };

    if (query && query !== 'undefined') {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { skills: { has: query } },
      ];
    }

    if (filters.jobType) where.jobType = filters.jobType;
    if (filters.location) where.location = { contains: filters.location, mode: 'insensitive' };
    if (filters.minSalary) where.salaryMin = { gte: Number(filters.minSalary) };
    if (filters.maxSalary) where.salaryMax = { lte: Number(filters.maxSalary) };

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

  async searchCandidates(query: string, filters: any, recruiterId: string, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    // Verify recruiter has access to at least one company
    const company = await prisma.company.findFirst({
      where: {
        members: { some: { userId: recruiterId } },
      },
    });

    if (!company) {
      throw new Error('Not authorized');
    }

    const where: any = {
      role: 'JOB_SEEKER',
    };

    if (query && query !== 'undefined') {
      where.OR = [
        { profile: { firstName: { contains: query, mode: 'insensitive' } } },
        { profile: { lastName: { contains: query, mode: 'insensitive' } } },
        { profile: { headline: { contains: query, mode: 'insensitive' } } },
      ];
    }

    if (filters.location) {
      where.profile = {
        location: { contains: filters.location, mode: 'insensitive' },
      };
    }

    const [rawCandidates, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: { profile: true },
      }),
      prisma.user.count({ where }),
    ]);

    const candidates = rawCandidates.map((u: any) => {
      const { passwordHash, twoFactorSecret, ...safe } = u;
      return safe;
    });

    return { candidates, total };
  }

  async searchCompanies(query: string, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const where: any = {};

    if (query && query !== 'undefined') {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      prisma.company.count({ where }),
    ]);

    return { companies, total };
  }

  async getAutocomplete(query: string, type: string) {
    if (!query || query.length < 2) {
      return [];
    }

    const limit = 10;

    if (type === 'jobTitles') {
      const titles = await prisma.job.findMany({
        where: {
          title: { contains: query, mode: 'insensitive' },
          status: 'PUBLISHED',
        },
        select: { title: true },
        distinct: ['title'],
        take: limit,
      });

      return titles.map((t) => t.title);
    }

    if (type === 'companies') {
      const companies = await prisma.company.findMany({
        where: {
          name: { contains: query, mode: 'insensitive' },
        },
        select: { name: true },
        distinct: ['name'],
        take: limit,
      });

      return companies.map((c) => c.name);
    }

    return [];
  }
}

export const searchService = new SearchService();
