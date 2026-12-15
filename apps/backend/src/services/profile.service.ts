// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export class ProfileService {
  async getCounselorProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        counselorProfile: true,
      },
    });

    if (!user) throw new NotFoundError('User not found');
    return {
      profile: user.profile,
      counselorProfile: user.counselorProfile,
    };
  }

  async getWorkExperiences(userId: string) {
    const experiences = await prisma.workExperience.findMany({
      where: { userId },
      orderBy: { order: 'asc' },
    });
    return experiences;
  }

  async addWorkExperience(userId: string, data: {
    company: string;
    jobTitle?: string;  // alias — maps to schema field "title"
    title?: string;
    description?: string;
    startDate: Date;
    endDate?: Date;
    currentlyWorking?: boolean;  // alias — maps to schema field "isCurrent"
    isCurrent?: boolean;
  }) {
    const maxOrder = await prisma.workExperience.findFirst({
      where: { userId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const experience = await prisma.workExperience.create({
      data: {
        userId,
        title: data.title || data.jobTitle || '',
        company: data.company,
        description: data.description,
        startDate: data.startDate,
        endDate: data.endDate,
        isCurrent: data.isCurrent ?? data.currentlyWorking ?? false,
        order: (maxOrder?.order || 0) + 1,
      },
    });

    return experience;
  }

  async updateWorkExperience(userId: string, experienceId: string, data: Partial<{
    company: string;
    jobTitle: string;  // alias
    title: string;
    description: string;
    startDate: Date;
    endDate: Date;
    currentlyWorking: boolean;  // alias
    isCurrent: boolean;
  }>) {
    const experience = await prisma.workExperience.findUnique({
      where: { id: experienceId },
    });

    if (!experience || experience.userId !== userId) {
      throw new ForbiddenError('Cannot update this experience');
    }

    // Map alias fields to schema field names
    const { jobTitle, currentlyWorking, ...rest } = data as any;
    const updateData: any = { ...rest };
    if (jobTitle !== undefined && !updateData.title) updateData.title = jobTitle;
    if (currentlyWorking !== undefined && updateData.isCurrent === undefined) updateData.isCurrent = currentlyWorking;

    return await prisma.workExperience.update({
      where: { id: experienceId },
      data: updateData,
    });
  }

  async deleteWorkExperience(userId: string, experienceId: string) {
    const experience = await prisma.workExperience.findUnique({
      where: { id: experienceId },
    });

    if (!experience || experience.userId !== userId) {
      throw new ForbiddenError('Cannot delete this experience');
    }

    await prisma.workExperience.delete({
      where: { id: experienceId },
    });
  }

  async getEducation(userId: string) {
    const education = await prisma.education.findMany({
      where: { userId },
      orderBy: { order: 'asc' },
    });
    return education;
  }

  async addEducation(userId: string, data: {
    school?: string;         // alias — maps to schema field "institution"
    institution?: string;
    degree: string;
    field?: string;
    startDate: Date;
    endDate?: Date;
    isCurrent?: boolean;
    description?: string;
    gpa?: number;
  }) {
    const maxOrder = await prisma.education.findFirst({
      where: { userId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const education = await prisma.education.create({
      data: {
        userId,
        institution: data.institution || data.school || '',
        degree: data.degree,
        field: data.field,
        startDate: data.startDate,
        endDate: data.endDate,
        isCurrent: data.isCurrent ?? false,
        description: data.description,
        gpa: data.gpa,
        order: (maxOrder?.order || 0) + 1,
      },
    });

    return education;
  }

  async updateEducation(userId: string, educationId: string, data: Partial<{
    school?: string;      // alias
    institution?: string;
    degree?: string;
    field?: string;
    startDate?: Date;
    endDate?: Date;
    description?: string;
  }>) {
    const education = await prisma.education.findUnique({
      where: { id: educationId },
    });

    if (!education || education.userId !== userId) {
      throw new ForbiddenError('Cannot update this education');
    }

    // Map alias fields to schema field names
    const { school, ...rest } = data as any;
    const updateData: any = { ...rest };
    if (school !== undefined && !updateData.institution) updateData.institution = school;

    return await prisma.education.update({
      where: { id: educationId },
      data: updateData,
    });
  }

  async deleteEducation(userId: string, educationId: string) {
    const education = await prisma.education.findUnique({
      where: { id: educationId },
    });

    if (!education || education.userId !== userId) {
      throw new ForbiddenError('Cannot delete this education');
    }

    await prisma.education.delete({
      where: { id: educationId },
    });
  }

  async getSkills(userId: string) {
    // Schema model is UserSkill (not Skill)
    const skills = await prisma.userSkill.findMany({
      where: { userId },
    });
    return skills;
  }

  async addSkill(userId: string, data: {
    name: string;
    endorsements?: number;
    proficiency?: string;
  }) {
    const skill = await prisma.userSkill.create({
      data: {
        userId,
        name: data.name,
        proficiency: data.proficiency || 'INTERMEDIATE',
      },
    });
    return skill;
  }

  async removeSkill(userId: string, skillId: string) {
    const skill = await prisma.userSkill.findUnique({
      where: { id: skillId },
    });

    if (!skill || skill.userId !== userId) {
      throw new ForbiddenError('Cannot remove this skill');
    }

    await prisma.userSkill.delete({
      where: { id: skillId },
    });
  }

  async getCertifications(userId: string) {
    const certs = await prisma.certification.findMany({
      where: { userId },
    });
    return certs;
  }

  async addCertification(userId: string, data: {
    name: string;
    issuer: string;
    issueDate: Date;
    expiryDate?: Date;
    credentialUrl?: string;
  }) {
    const cert = await prisma.certification.create({
      data: {
        userId,
        ...data,
      },
    });
    return cert;
  }

  async updateCertification(userId: string, certId: string, data: {
    name?: string;
    issuer?: string;
    issueDate?: Date;
    expiryDate?: Date;
    credentialUrl?: string;
  }) {
    const cert = await prisma.certification.findUnique({ where: { id: certId } });
    if (!cert || cert.userId !== userId) throw new ForbiddenError('Cannot update this certification');
    return prisma.certification.update({ where: { id: certId }, data });
  }

  async deleteCertification(userId: string, certId: string) {
    const cert = await prisma.certification.findUnique({
      where: { id: certId },
    });

    if (!cert || cert.userId !== userId) {
      throw new ForbiddenError('Cannot delete this certification');
    }

    await prisma.certification.delete({
      where: { id: certId },
    });
  }

  async getLanguages(userId: string) {
    // Schema model is UserLanguage (not Language); field is "language" not "name"
    const languages = await prisma.userLanguage.findMany({
      where: { userId },
    });
    return languages;
  }

  async addLanguage(userId: string, data: {
    name?: string;
    language?: string;  // schema field name
    proficiency: string;
  }) {
    const language = await prisma.userLanguage.create({
      data: {
        userId,
        language: data.language || data.name || '',
        proficiency: data.proficiency || 'CONVERSATIONAL',
      },
    });
    return language;
  }

  async removeLanguage(userId: string, languageId: string) {
    const language = await prisma.userLanguage.findUnique({
      where: { id: languageId },
    });

    if (!language || language.userId !== userId) {
      throw new ForbiddenError('Cannot remove this language');
    }

    await prisma.userLanguage.delete({
      where: { id: languageId },
    });
  }

  async getJobPreferences(userId: string) {
    const preferences = await prisma.jobPreference.findUnique({
      where: { userId },
    });
    return preferences;
  }

  async updateJobPreferences(userId: string, data: Partial<{
    jobTitles?: string[];
    desiredTitles?: string[];      // schema field name
    industries?: string[];
    locations?: string[];
    preferredLocations?: string[]; // schema field name
    remoteWork?: boolean;
    remotePreference?: string;     // schema field name (LocationType)
    salaryMin?: number;
    minSalary?: number;            // schema field name
    salaryMax?: number;
    maxSalary?: number;            // schema field name
    workType?: string;
    jobTypes?: string[];           // schema field name
    willingToRelocate?: boolean;
    availability?: string;
    currency?: string;
  }>) {
    // Map frontend field names to schema field names
    const mapped: any = {};
    if (data.desiredTitles !== undefined) mapped.desiredTitles = data.desiredTitles;
    else if (data.jobTitles !== undefined) mapped.desiredTitles = data.jobTitles;
    if (data.industries !== undefined) mapped.industries = data.industries;
    if (data.preferredLocations !== undefined) mapped.preferredLocations = data.preferredLocations;
    else if (data.locations !== undefined) mapped.preferredLocations = data.locations;
    if (data.remotePreference !== undefined) mapped.remotePreference = data.remotePreference;
    else if (data.remoteWork !== undefined) mapped.remotePreference = data.remoteWork ? 'REMOTE' : 'HYBRID';
    if (data.minSalary !== undefined) mapped.minSalary = data.minSalary;
    else if (data.salaryMin !== undefined) mapped.minSalary = data.salaryMin;
    if (data.maxSalary !== undefined) mapped.maxSalary = data.maxSalary;
    else if (data.salaryMax !== undefined) mapped.maxSalary = data.salaryMax;
    if (data.jobTypes !== undefined) mapped.jobTypes = data.jobTypes;
    if (data.availability !== undefined) mapped.availability = data.availability;
    if (data.currency !== undefined) mapped.currency = data.currency;

    const preferences = await prisma.jobPreference.upsert({
      where: { userId },
      update: mapped,
      create: {
        userId,
        ...mapped,
      },
    });
    return preferences;
  }

  async calculateCompletionScore(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        workExperiences: true,
        education: true,
        skills: true,             // schema relation name on User model
        certifications: true,
        languages: true,          // schema relation name on User model
      },
    });

    if (!user) throw new NotFoundError('User not found');

    let score = 0;
    const weights = {
      profile: 20,
      experience: 20,
      education: 15,
      skills: 20,
      certifications: 10,
      languages: 5,
      preferences: 10,
    };

    // Profile completeness — schema fields: firstName, lastName, phone, location, summary, headline, avatarUrl
    if (user.profile) {
      let profileFields = 0;
      if (user.profile.firstName) profileFields++;
      if (user.profile.lastName) profileFields++;
      if (user.profile.phone) profileFields++;
      if (user.profile.location) profileFields++;
      if (user.profile.summary || user.profile.headline) profileFields++;
      if (user.profile.avatarUrl) profileFields++;
      score += (profileFields / 6) * weights.profile;
    }

    // Work experience
    if (user.workExperiences && user.workExperiences.length > 0) {
      score += Math.min(user.workExperiences.length / 3, 1) * weights.experience;
    }

    // Education
    if (user.education && user.education.length > 0) {
      score += Math.min(user.education.length / 2, 1) * weights.education;
    }

    // Skills (schema relation: skills on User model)
    if (user.skills && user.skills.length > 0) {
      score += Math.min(user.skills.length / 10, 1) * weights.skills;
    }

    // Certifications
    if (user.certifications && user.certifications.length > 0) {
      score += Math.min(user.certifications.length / 2, 1) * weights.certifications;
    }

    // Languages (schema relation: languages on User model)
    if (user.languages && user.languages.length > 0) {
      score += Math.min(user.languages.length / 3, 1) * weights.languages;
    }

    // Job preferences — schema fields: desiredTitles, industries, preferredLocations
    const prefs = await this.getJobPreferences(userId);
    if (prefs && (prefs.desiredTitles?.length || prefs.industries?.length || prefs.preferredLocations?.length)) {
      score += weights.preferences;
    }

    return Math.round(score);
  }
}

export const profileService = new ProfileService();
