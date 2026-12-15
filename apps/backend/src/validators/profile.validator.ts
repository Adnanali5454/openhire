import { z } from 'zod';
import { LocationType, JobType } from '@prisma/client';

export const updateProfileSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  headline: z.string().max(120).optional(),
  summary: z.string().max(500).optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  linkedinUrl: z.string().url().optional(),
  githubUrl: z.string().url().optional(),
  portfolioUrl: z.string().url().optional(),
  twitterUrl: z.string().url().optional(),
  websiteUrl: z.string().url().optional(),
  visibility: z.enum(['PUBLIC', 'RECRUITERS_ONLY', 'HIDDEN']).optional(),
  isOpenToWork: z.boolean().optional(),
  expectedSalaryMin: z.number().positive().optional(),
  expectedSalaryMax: z.number().positive().optional(),
  currency: z.string().default('USD'),
});

export const addWorkExperienceSchema = z.object({
  title: z.string().min(2),
  company: z.string().min(2),
  location: z.string().optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  isCurrent: z.boolean().default(false),
  description: z.string().max(1000).optional(),
  skills: z.array(z.string()).default([]),
});

export const addEducationSchema = z.object({
  institution: z.string().min(2),
  degree: z.string().min(2),
  field: z.string().optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  isCurrent: z.boolean().default(false),
  gpa: z.number().min(0).max(4).optional(),
  description: z.string().max(1000).optional(),
});

export const addSkillSchema = z.object({
  name: z.string().min(2),
  proficiency: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).default('INTERMEDIATE'),
  yearsOfExp: z.number().optional(),
});

export const addCertificationSchema = z.object({
  name: z.string().min(2),
  issuer: z.string().min(2),
  issueDate: z.coerce.date().optional(),
  expiryDate: z.coerce.date().optional(),
  credentialId: z.string().optional(),
  credentialUrl: z.string().url().optional(),
});

export const addLanguageSchema = z.object({
  language: z.string().min(2),
  proficiency: z.enum(['BASIC', 'CONVERSATIONAL', 'PROFESSIONAL', 'NATIVE']).default('CONVERSATIONAL'),
});

export const updateJobPreferenceSchema = z.object({
  desiredTitles: z.array(z.string()).default([]),
  industries: z.array(z.string()).default([]),
  jobTypes: z.array(z.nativeEnum(JobType)).default([]),
  preferredLocations: z.array(z.string()).default([]),
  remotePreference: z.nativeEnum(LocationType).default('HYBRID'),
  minSalary: z.number().optional(),
  maxSalary: z.number().optional(),
  currency: z.string().default('USD'),
  availability: z.enum(['IMMEDIATELY', '2_WEEKS', '1_MONTH', '3_MONTHS']).default('IMMEDIATELY'),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type AddWorkExperienceInput = z.infer<typeof addWorkExperienceSchema>;
export type AddEducationInput = z.infer<typeof addEducationSchema>;
export type AddSkillInput = z.infer<typeof addSkillSchema>;
export type AddCertificationInput = z.infer<typeof addCertificationSchema>;
export type AddLanguageInput = z.infer<typeof addLanguageSchema>;
export type UpdateJobPreferenceInput = z.infer<typeof updateJobPreferenceSchema>;
