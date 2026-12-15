import { Request, Response, NextFunction } from 'express';
import { profileService } from '../services/profile.service';
import { AddWorkExperienceInput, AddEducationInput, AddSkillInput, AddCertificationInput, UpdateProfileInput } from '../validators/profile.validator';
import prisma from '../config/database';
import { AppError } from '../utils/errors';

export class ProfileController {
  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('Unauthorized', 401);
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true },
      });
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('Unauthorized', 401);
      const data = req.body as UpdateProfileInput;
      // Fetch existing profile so we can supply required fields on create
      const existing = await prisma.userProfile.findUnique({ where: { userId } });
      const profile = await prisma.userProfile.upsert({
        where: { userId },
        update: data as any,
        create: {
          userId,
          firstName: (data as any).firstName ?? existing?.firstName ?? 'User',
          lastName: (data as any).lastName ?? existing?.lastName ?? '',
          ...(data as any),
        },
      });
      res.json({ success: true, data: profile });
    } catch (error) {
      next(error);
    }
  }

  async getCounselorProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await profileService.getCounselorProfile(req.user!.id);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getWorkExperiences(req: Request, res: Response, next: NextFunction) {
    try {
      const experiences = await profileService.getWorkExperiences(req.user!.id);
      res.json({ success: true, data: experiences });
    } catch (error) {
      next(error);
    }
  }

  async addWorkExperience(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as AddWorkExperienceInput;
      // Map validator field names to service field names; coerce dates to Date objects
      const serviceData = {
        company: data.company,
        jobTitle: (data as any).title || (data as any).jobTitle,
        description: data.description,
        startDate: new Date((data.startDate as any) || Date.now()),
        endDate: data.endDate ? new Date(data.endDate as any) : undefined,
        currentlyWorking: (data as any).isCurrent ?? (data as any).currentlyWorking,
      };
      const experience = await profileService.addWorkExperience(req.user!.id, serviceData);
      res.status(201).json({ success: true, data: experience });
    } catch (error) {
      next(error);
    }
  }

  async updateWorkExperience(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = req.body;
      const serviceData: any = {};
      if (data.title !== undefined) serviceData.jobTitle = data.title;
      if (data.company !== undefined) serviceData.company = data.company;
      if (data.description !== undefined) serviceData.description = data.description;
      if (data.startDate !== undefined) serviceData.startDate = new Date(data.startDate);
      if (data.endDate !== undefined) serviceData.endDate = new Date(data.endDate);
      if (data.isCurrent !== undefined) serviceData.currentlyWorking = data.isCurrent;
      const experience = await profileService.updateWorkExperience(req.user!.id, id, serviceData);
      res.json({ success: true, data: experience });
    } catch (error) {
      next(error);
    }
  }

  async deleteWorkExperience(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await profileService.deleteWorkExperience(req.user!.id, id);
      res.json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  async getEducation(req: Request, res: Response, next: NextFunction) {
    try {
      const education = await profileService.getEducation(req.user!.id);
      res.json({ success: true, data: education });
    } catch (error) {
      next(error);
    }
  }

  async addEducation(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as AddEducationInput;
      // Map validator fields to service fields; coerce dates
      const serviceData = {
        school: (data as any).institution || (data as any).school,
        degree: data.degree,
        field: data.field || (data as any).fieldOfStudy,
        startDate: new Date((data.startDate as any) || Date.now()),
        endDate: data.endDate ? new Date(data.endDate as any) : undefined,
        isCurrent: (data as any).isCurrent,
        description: data.description,
        gpa: (data as any).gpa,
      };
      const education = await profileService.addEducation(req.user!.id, serviceData);
      res.status(201).json({ success: true, data: education });
    } catch (error) {
      next(error);
    }
  }

  async updateEducation(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = req.body;
      const serviceData: any = {};
      if (data.institution !== undefined) serviceData.school = data.institution;
      if (data.school !== undefined) serviceData.school = data.school;
      if (data.degree !== undefined) serviceData.degree = data.degree;
      if (data.field !== undefined) serviceData.field = data.field;
      if (data.startDate !== undefined) serviceData.startDate = new Date(data.startDate);
      if (data.endDate !== undefined) serviceData.endDate = new Date(data.endDate);
      if (data.description !== undefined) serviceData.description = data.description;
      const education = await profileService.updateEducation(req.user!.id, id, serviceData);
      res.json({ success: true, data: education });
    } catch (error) {
      next(error);
    }
  }

  async deleteEducation(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await profileService.deleteEducation(req.user!.id, id);
      res.json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  async getSkills(req: Request, res: Response, next: NextFunction) {
    try {
      const skills = await profileService.getSkills(req.user!.id);
      res.json({ success: true, data: skills });
    } catch (error) {
      next(error);
    }
  }

  async addSkill(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as AddSkillInput;
      const skill = await profileService.addSkill(req.user!.id, { name: data.name, proficiency: (data as any).level || (data as any).proficiency });
      res.status(201).json({ success: true, data: skill });
    } catch (error) {
      next(error);
    }
  }

  async removeSkill(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await profileService.removeSkill(req.user!.id, id);
      res.json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  // Route alias
  async deleteSkill(req: Request, res: Response, next: NextFunction) {
    return this.removeSkill(req, res, next);
  }

  async getCertifications(req: Request, res: Response, next: NextFunction) {
    try {
      const certs = await profileService.getCertifications(req.user!.id);
      res.json({ success: true, data: certs });
    } catch (error) {
      next(error);
    }
  }

  async addCertification(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body as AddCertificationInput;
      const serviceData = {
        name: data.name,
        issuer: data.issuer,
        issueDate: data.issueDate ? new Date(data.issueDate as any) : new Date(),
        expiryDate: data.expiryDate ? new Date(data.expiryDate as any) : undefined,
        credentialUrl: data.credentialUrl,
      };
      const cert = await profileService.addCertification(req.user!.id, serviceData);
      res.status(201).json({ success: true, data: cert });
    } catch (error) {
      next(error);
    }
  }

  async updateCertification(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('Unauthorized', 401);
      const { id } = req.params;
      const cert = await profileService.updateCertification(userId, id, req.body);
      res.json({ success: true, data: cert });
    } catch (error) {
      next(error);
    }
  }

  async deleteCertification(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await profileService.deleteCertification(req.user!.id, id);
      res.json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  async getLanguages(req: Request, res: Response, next: NextFunction) {
    try {
      const languages = await profileService.getLanguages(req.user!.id);
      res.json({ success: true, data: languages });
    } catch (error) {
      next(error);
    }
  }

  async addLanguage(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      const language = await profileService.addLanguage(req.user!.id, { name: data.language || data.name, proficiency: data.proficiency });
      res.status(201).json({ success: true, data: language });
    } catch (error) {
      next(error);
    }
  }

  async removeLanguage(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await profileService.removeLanguage(req.user!.id, id);
      res.json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  // Route alias
  async deleteLanguage(req: Request, res: Response, next: NextFunction) {
    return this.removeLanguage(req, res, next);
  }

  async getJobPreferences(req: Request, res: Response, next: NextFunction) {
    try {
      const prefs = await profileService.getJobPreferences(req.user!.id);
      res.json({ success: true, data: prefs });
    } catch (error) {
      next(error);
    }
  }

  async updateJobPreferences(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      const prefs = await profileService.updateJobPreferences(req.user!.id, data);
      res.json({ success: true, data: prefs });
    } catch (error) {
      next(error);
    }
  }

  async getCompletionScore(req: Request, res: Response, next: NextFunction) {
    try {
      const score = await profileService.calculateCompletionScore(req.user!.id);
      res.json({ success: true, data: { score } });
    } catch (error) {
      next(error);
    }
  }
}

export const profileController = new ProfileController();
export default profileController;
