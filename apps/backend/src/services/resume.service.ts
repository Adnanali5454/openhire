// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import { generateResumePdf } from '../utils/resume-pdf';

export class ResumeService {
  async listResumes(userId: string, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const [resumes, total] = await Promise.all([
      prisma.resume.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.resume.count({ where: { userId } }),
    ]);

    return { resumes, total };
  }

  async getResume(id: string, userId: string) {
    const resume = await prisma.resume.findUnique({ where: { id } });

    if (!resume) {
      throw new NotFoundError('Resume not found');
    }
    if (resume.userId !== userId) {
      throw new ForbiddenError('Cannot access this resume');
    }

    return resume;
  }

  async createResume(userId: string, data: {
    name?: string;
    title?: string;
    template?: string;
    content?: any;
    pdfUrl?: string;
  }) {
    const resume = await prisma.resume.create({
      data: {
        userId,
        name: data.name || data.title || 'Untitled Resume',
        template: data.template || 'modern',
        content: data.content || {},
        ...(data.pdfUrl ? { pdfUrl: data.pdfUrl } : {}),
      },
    });

    return resume;
  }

  async updateResume(id: string, userId: string, data: Partial<{
    name: string;
    title: string;
    template: string;
    content: any;
    pdfUrl: string;
    isDefault: boolean;
    atsScore: number;
  }>) {
    const resume = await prisma.resume.findUnique({ where: { id } });

    if (!resume) {
      throw new NotFoundError('Resume not found');
    }
    if (resume.userId !== userId) {
      throw new ForbiddenError('Cannot update this resume');
    }

    // Only these fields are editable. In particular not `userId` or `pdfUrl`, which decide who can open the file.
    const { name, title, template, content, isDefault, atsScore } = data;
    const updateData = { name: name || title || undefined, template, content, isDefault, atsScore };

    return await prisma.resume.update({ where: { id }, data: updateData });
  }

  async deleteResume(id: string, userId: string) {
    const resume = await prisma.resume.findUnique({ where: { id } });

    if (!resume) {
      throw new NotFoundError('Resume not found');
    }
    if (resume.userId !== userId) {
      throw new ForbiddenError('Cannot delete this resume');
    }

    await prisma.resume.delete({ where: { id } });
  }

  async setDefaultResume(id: string, userId: string) {
    const resume = await prisma.resume.findUnique({ where: { id } });

    if (!resume) {
      throw new NotFoundError('Resume not found');
    }
    if (resume.userId !== userId) {
      throw new ForbiddenError('Cannot set this resume as default');
    }

    await prisma.resume.updateMany({
      where: { userId, id: { not: id } },
      data: { isDefault: false },
    });

    return await prisma.resume.update({
      where: { id },
      data: { isDefault: true },
    });
  }

  async generatePdf(resumeId: string, userId: string): Promise<Buffer> {
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
      include: {
        user: {
          include: {
            profile: true,
            workExperiences: { orderBy: { startDate: 'desc' } },
            education: { orderBy: { startDate: 'desc' } },
            skills: true,
          },
        },
      },
    });

    if (!resume) {
      throw new NotFoundError('Resume not found');
    }

    if (resume.userId !== userId) {
      throw new ForbiddenError('Cannot access this resume');
    }

    const user = resume.user;
    const profile = user.profile;

    const fullName = profile
      ? `${profile.firstName} ${profile.lastName}`.trim()
      : user.email;

    const pdfBuffer = await generateResumePdf({
      fullName,
      email: user.email,
      phone: profile?.phone ?? undefined,
      location: profile?.location ?? undefined,
      linkedinUrl: profile?.linkedinUrl ?? undefined,
      summary: profile?.summary ?? (resume.content as any)?.summary ?? undefined,
      workExperiences: (user.workExperiences ?? []).map((exp: any) => ({
        title: exp.title,
        company: exp.company,
        location: exp.location ?? undefined,
        startDate: exp.startDate,
        endDate: exp.endDate,
        isCurrent: exp.isCurrent,
        description: exp.description ?? undefined,
      })),
      education: (user.education ?? []).map((edu: any) => ({
        institution: edu.institution,
        degree: edu.degree,
        field: edu.field ?? undefined,
        startDate: edu.startDate,
        endDate: edu.endDate,
        gpa: edu.gpa ?? undefined,
      })),
      skills: (user.skills ?? []).map((s: any) => ({ name: s.name })),
    });

    return pdfBuffer;
  }
}

export const resumeService = new ResumeService();
