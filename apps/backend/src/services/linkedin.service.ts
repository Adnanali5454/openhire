import axios from 'axios';
import crypto from 'crypto';
import prisma from '../config/database';
import env from '../config/env';

interface LinkedInProfile {
  id: string;
  firstName: string;
  lastName: string;
  headline?: string;
  summary?: string;
  profilePicture?: string;
  email?: string;
  positions?: LinkedInPosition[];
  educations?: LinkedInEducation[];
  skills?: string[];
  location?: string;
}

interface LinkedInPosition {
  title: string;
  companyName: string;
  description?: string;
  startDate?: { month?: number; year: number };
  endDate?: { month?: number; year: number };
  isCurrent?: boolean;
  location?: string;
}

interface LinkedInEducation {
  schoolName: string;
  degree?: string;
  fieldOfStudy?: string;
  startDate?: { year: number };
  endDate?: { year: number };
  description?: string;
}

export class LinkedInService {
  // Get the OAuth URL for LinkedIn authorization
  getAuthUrl(state?: string): string | null {
    if (!env.LINKEDIN_CLIENT_ID) return null;

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: env.LINKEDIN_CLIENT_ID,
      redirect_uri:
        env.LINKEDIN_OAUTH_CALLBACK || `${env.API_BASE_URL}/api/v1/linkedin/callback`,
      scope: 'openid profile email',
      state: state
        ? `${state}:${crypto.randomBytes(8).toString('hex')}`
        : crypto.randomBytes(16).toString('hex'),
    });

    return `https://www.linkedin.com/oauth/v2/authorization?${params}`;
  }

  async exchangeCode(code: string): Promise<string | null> {
    if (!env.LINKEDIN_CLIENT_ID || !env.LINKEDIN_CLIENT_SECRET) return null;

    try {
      const response = await axios.post(
        'https://www.linkedin.com/oauth/v2/accessToken',
        new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri:
            env.LINKEDIN_OAUTH_CALLBACK || `${env.API_BASE_URL}/api/v1/linkedin/callback`,
          client_id: env.LINKEDIN_CLIENT_ID,
          client_secret: env.LINKEDIN_CLIENT_SECRET,
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );
      return response.data.access_token || null;
    } catch (error) {
      console.error('[LinkedIn] Token exchange failed:', error);
      return null;
    }
  }

  async fetchProfile(accessToken: string): Promise<LinkedInProfile | null> {
    try {
      const res = await axios.get('https://api.linkedin.com/v2/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const p = res.data;
      return {
        id: p.sub,
        firstName: p.given_name || '',
        lastName: p.family_name || '',
        headline: undefined,
        summary: undefined,
        profilePicture: p.picture,
        email: p.email,
        location: undefined,
      };
    } catch (error) {
      console.error('[LinkedIn] Fetch profile failed:', error);
      return null;
    }
  }

  async importToProfile(userId: string, accessToken: string): Promise<{ imported: string[] }> {
    const liProfile = await this.fetchProfile(accessToken);
    if (!liProfile) throw new Error('Could not fetch LinkedIn profile');

    const imported: string[] = [];

    // Store LinkedIn ID and token
    await prisma.user.update({
      where: { id: userId },
      data: {
        linkedinId: liProfile.id,
        linkedinAccessToken: accessToken,
      },
    });

    // Update UserProfile
    const updateData: any = {};
    if (liProfile.firstName) updateData.firstName = liProfile.firstName;
    if (liProfile.lastName) updateData.lastName = liProfile.lastName;
    if (liProfile.headline) updateData.headline = liProfile.headline;
    if (liProfile.summary) updateData.summary = liProfile.summary;
    if (liProfile.profilePicture) updateData.avatarUrl = liProfile.profilePicture;
    if (liProfile.location) updateData.location = liProfile.location;
    if (liProfile.email) updateData.linkedinUrl = `https://www.linkedin.com/in/${liProfile.id}`;

    await prisma.userProfile.upsert({
      where: { userId },
      update: updateData,
      create: {
        userId,
        firstName: liProfile.firstName,
        lastName: liProfile.lastName,
        ...updateData,
      },
    });
    imported.push('profile');

    // Import work experience
    if (liProfile.positions?.length) {
      for (const pos of liProfile.positions) {
        await prisma.workExperience.create({
          data: {
            userId,
            title: pos.title,
            company: pos.companyName,
            description: pos.description,
            isCurrent: pos.isCurrent || false,
            startDate: pos.startDate
              ? new Date(pos.startDate.year, (pos.startDate.month || 1) - 1, 1)
              : new Date(),
            endDate:
              !pos.isCurrent && pos.endDate
                ? new Date(pos.endDate.year, (pos.endDate.month || 12) - 1, 1)
                : null,
          },
        });
      }
      imported.push(`${liProfile.positions.length} work experiences`);
    }

    // Import education
    if (liProfile.educations?.length) {
      for (const edu of liProfile.educations) {
        await prisma.education.create({
          data: {
            userId,
            institution: edu.schoolName,
            degree: edu.degree || 'BACHELOR',
            field: edu.fieldOfStudy || '',
            description: edu.description,
            startDate: edu.startDate ? new Date(edu.startDate.year, 0, 1) : new Date(),
            endDate: edu.endDate ? new Date(edu.endDate.year, 11, 31) : null,
            isCurrent: !edu.endDate,
          },
        });
      }
      imported.push(`${liProfile.educations.length} educations`);
    }

    // Import skills
    if (liProfile.skills?.length) {
      const existingSkills = await prisma.userSkill.findMany({ where: { userId } });
      const existingNames = new Set(existingSkills.map((s: { name: string }) => s.name.toLowerCase()));

      for (const skill of liProfile.skills) {
        if (!existingNames.has(skill.toLowerCase())) {
          await prisma.userSkill.create({
            data: { userId, name: skill, proficiency: 'INTERMEDIATE' },
          });
        }
      }
      imported.push(`${liProfile.skills.length} skills`);
    }

    return { imported };
  }

  // Connect via sign-in: find or create user by LinkedIn ID
  async findOrCreateUser(liProfile: LinkedInProfile, accessToken: string) {
    let user = await prisma.user.findFirst({
      where: { linkedinId: liProfile.id },
      include: { profile: true },
    });

    if (!user && liProfile.email) {
      user = await prisma.user.findUnique({
        where: { email: liProfile.email },
        include: { profile: true },
      });
      if (user) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { linkedinId: liProfile.id, linkedinAccessToken: accessToken },
          include: { profile: true },
        });
      }
    }

    if (!user && liProfile.email) {
      const freePlan = await prisma.subscriptionPlan.upsert({
        where: { tier_role: { tier: 'FREE', role: 'JOB_SEEKER' } },
        update: {},
        create: { tier: 'FREE', role: 'JOB_SEEKER', name: 'Free', price: 0, interval: 'month', features: {}, limits: {} },
      });

      user = await prisma.user.create({
        data: {
          email: liProfile.email,
          role: 'JOB_SEEKER',
          status: 'ACTIVE',
          emailVerified: true,
          linkedinId: liProfile.id,
          linkedinAccessToken: accessToken,
          profile: {
            create: {
              firstName: liProfile.firstName,
              lastName: liProfile.lastName,
              headline: liProfile.headline,
              summary: liProfile.summary,
              avatarUrl: liProfile.profilePicture,
              location: liProfile.location,
              linkedinUrl: `https://www.linkedin.com/in/${liProfile.id}`,
            },
          },
          ...(freePlan
            ? {
                subscription: {
                  create: {
                    planId: freePlan.id,
                    status: 'ACTIVE',
                    currentPeriodStart: new Date(),
                    currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                  },
                },
              }
            : {}),
        },
        include: { profile: true },
      });
    }

    return user;
  }
}

export const linkedinService = new LinkedInService();
export default linkedinService;
