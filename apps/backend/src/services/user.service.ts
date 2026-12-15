import prisma from '../config/database';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { UserStatus } from '@prisma/client';

export class UserService {
  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        subscription: {
          include: { plan: true },
        },
      },
    });

    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  async getPublicProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        workExperiences: { orderBy: { order: 'asc' } },
        education: { orderBy: { order: 'asc' } },
        skills: true,
        certifications: true,
        languages: true,
      },
    });

    if (!user) throw new NotFoundError('User not found');

    // Check visibility
    if (user.profile?.visibility === 'HIDDEN') {
      throw new ForbiddenError('This profile is not public');
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      profile: user.profile,
      workExperiences: user.workExperiences,
      education: user.education,
      skills: user.skills,
      certifications: user.certifications,
      languages: user.languages,
    };
  }

  async updateProfile(userId: string, data: any) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    return prisma.userProfile.update({
      where: { userId },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        headline: data.headline,
        summary: data.summary,
        phone: data.phone,
        location: data.location,
        city: data.city,
        state: data.state,
        country: data.country,
        linkedinUrl: data.linkedinUrl,
        githubUrl: data.githubUrl,
        portfolioUrl: data.portfolioUrl,
        twitterUrl: data.twitterUrl,
        websiteUrl: data.websiteUrl,
        visibility: data.visibility,
        isOpenToWork: data.isOpenToWork,
        expectedSalaryMin: data.expectedSalaryMin,
        expectedSalaryMax: data.expectedSalaryMax,
        currency: data.currency,
      },
    });
  }

  async uploadAvatar(userId: string, url: string) {
    return prisma.userProfile.update({
      where: { userId },
      data: { avatarUrl: url },
    });
  }

  async deleteAccount(userId: string) {
    return prisma.user.delete({
      where: { id: userId },
    });
  }

  async searchUsers(query: string, limit: number = 20) {
    return prisma.user.findMany({
      where: {
        OR: [
          { email: { contains: query, mode: 'insensitive' } },
          { profile: { firstName: { contains: query, mode: 'insensitive' } } },
          { profile: { lastName: { contains: query, mode: 'insensitive' } } },
        ],
      },
      include: { profile: true },
      take: limit,
    });
  }

  async updateUserStatus(userId: string, status: UserStatus) {
    return prisma.user.update({
      where: { id: userId },
      data: { status },
    });
  }

  async getMultipleUsers(userIds: string[]) {
    return prisma.user.findMany({
      where: { id: { in: userIds } },
      include: { profile: true },
    });
  }
}

export default new UserService();
