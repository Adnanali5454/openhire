// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError, ConflictError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import { generateSlug, ensureUniqueSlug } from '../utils/slug';

export class CompanyService {
  async createCompany(userId: string, data: {
    name: string;
    description?: string;
    website?: string;
    logo?: string;
    banner?: string;
    location?: string;
    industry?: string;
  }) {
    const baseSlug = generateSlug(data.name);
    const slug = await ensureUniqueSlug(baseSlug, 'Company');

    const company = await prisma.company.create({
      data: {
        slug,
        name: data.name,
        description: data.description,
        website: data.website,
        logo: data.logo,
        banner: data.banner,
        location: data.location,
        industry: data.industry,
        members: {
          create: {
            userId,
            role: 'OWNER',
          },
        },
      },
      include: { members: true },
    });

    return company;
  }

  async getCompany(slugOrId: string) {
    // Accept either a slug or an id so /companies/:id and /companies/:slug both work
    const company = await prisma.company.findFirst({
      where: { OR: [{ slug: slugOrId }, { id: slugOrId }] },
      include: {
        members: {
          include: { user: { select: { id: true, email: true, profile: true } } },
        },
        jobs: { where: { status: 'PUBLISHED' }, take: 5 },
      },
    });

    if (!company) throw new NotFoundError('Company not found');
    return company;
  }

  async listCompanies(filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const where: any = {};
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.industry) {
      where.industry = filters.industry;
    }

    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip,
        take: limit,
        include: { _count: { select: { jobs: true, members: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.company.count({ where }),
    ]);

    return { companies, total };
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

  async updateCompany(id: string, userId: string, data: Partial<{
    name: string;
    description: string;
    website: string;
    logo: string;
    banner: string;
    location: string;
    industry: string;
  }>) {
    const company = await prisma.company.findUnique({
      where: { id },
      include: { members: true },
    });

    if (!company) throw new NotFoundError('Company not found');

    const member = company.members.find((m) => m.userId === userId);
    if (!member || (member.role !== 'OWNER' && member.role !== 'ADMIN')) {
      throw new ForbiddenError('Cannot update this company');
    }

    return await prisma.company.update({
      where: { id },
      data,
    });
  }

  async getCompanyJobs(companyIdOrSlug: string, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    // Support both ID and slug lookups
    const company = await prisma.company.findFirst({
      where: { OR: [{ id: companyIdOrSlug }, { slug: companyIdOrSlug }] },
      select: { id: true },
    });
    const companyId = company?.id || companyIdOrSlug;

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where: { companyId, status: 'PUBLISHED' },
        skip,
        take: limit,
        include: { company: { select: { name: true, logo: true, slug: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.job.count({ where: { companyId, status: 'PUBLISHED' } }),
    ]);

    return { jobs, total };
  }

  async getMembers(companyId: string) {
    const members = await prisma.companyMember.findMany({
      where: { companyId },
      include: {
        user: { select: { id: true, email: true, profile: true } },
      },
    });

    return members;
  }

  async inviteMember(companyId: string, userId: string, email: string, role: string) {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: { members: true },
    });

    if (!company) throw new NotFoundError('Company not found');

    const member = company.members.find((m) => m.userId === userId);
    if (!member || (member.role !== 'OWNER' && member.role !== 'ADMIN')) {
      throw new ForbiddenError('Cannot invite members to this company');
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      throw new NotFoundError('User not found');
    }

    const alreadyMember = company.members.find((m) => m.userId === existing.id);
    if (alreadyMember) {
      throw new ConflictError('User is already a member');
    }

    // Add member directly (no invite table in current schema)
    const newMember = await prisma.companyMember.create({
      data: {
        companyId,
        userId: existing.id,
        role: role as any,
      },
    });

    return newMember;
  }

  async updateMemberRole(companyId: string, userId: string, memberUserId: string, role: string) {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: { members: true },
    });

    if (!company) throw new NotFoundError('Company not found');

    const requester = company.members.find((m) => m.userId === userId);
    if (!requester || requester.role !== 'OWNER') {
      throw new ForbiddenError('Only owner can update roles');
    }

    return await prisma.companyMember.update({
      where: { companyId_userId: { companyId, userId: memberUserId } },
      data: { role: role as any },
    });
  }

  async removeMember(companyId: string, userId: string, memberUserId: string) {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: { members: true },
    });

    if (!company) throw new NotFoundError('Company not found');

    const requester = company.members.find((m) => m.userId === userId);
    if (!requester || (requester.role !== 'OWNER' && requester.role !== 'ADMIN')) {
      throw new ForbiddenError('Cannot remove members');
    }

    await prisma.companyMember.delete({
      where: { companyId_userId: { companyId, userId: memberUserId } },
    });
  }

  async joinCompany(userId: string, inviteCode: string) {
    throw new NotFoundError('Invite system not available');
  }
}

export const companyService = new CompanyService();
