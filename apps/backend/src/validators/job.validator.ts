import { z } from 'zod';
import { JobType, LocationType, ExperienceLevel, EducationLevel } from '@prisma/client';

export const createJobSchema = z.object({
  title: z.string().min(5),
  department: z.string().optional(),
  description: z.string().min(50),
  requirements: z.string().min(20).optional(),
  responsibilities: z.string().min(20).optional(),
  benefits: z.string().optional(),
  jobType: z.nativeEnum(JobType).default('FULL_TIME'),
  locationType: z.nativeEnum(LocationType).default('ON_SITE'),
  location: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  salaryMin: z.number().positive().optional(),
  salaryMax: z.number().positive().optional(),
  currency: z.string().default('USD'),
  experienceLevel: z.nativeEnum(ExperienceLevel).default('MID'),
  educationLevel: z.nativeEnum(EducationLevel).default('BACHELOR'),
  skills: z.array(z.string()).default([]),
  screeningQuestions: z.array(z.string()).default([]).optional(),
  deadline: z.coerce.date().optional(),
  isFeatured: z.boolean().default(false),
  isUrgent: z.boolean().default(false),
});

export const updateJobSchema = z.object({
  title: z.string().min(5).optional(),
  department: z.string().optional(),
  description: z.string().min(50).optional(),
  requirements: z.string().optional(),
  responsibilities: z.string().optional(),
  benefits: z.string().optional(),
  jobType: z.nativeEnum(JobType).optional(),
  locationType: z.nativeEnum(LocationType).optional(),
  location: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  salaryMin: z.number().positive().optional(),
  salaryMax: z.number().positive().optional(),
  currency: z.string().optional(),
  experienceLevel: z.nativeEnum(ExperienceLevel).optional(),
  educationLevel: z.nativeEnum(EducationLevel).optional(),
  skills: z.array(z.string()).optional(),
  deadline: z.coerce.date().optional(),
  isFeatured: z.boolean().optional(),
  isUrgent: z.boolean().optional(),
});

export const searchJobsSchema = z.object({
  q: z.string().optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().default(20),
  location: z.string().optional(),
  jobType: z.string().optional(),
  locationType: z.string().optional(),
  experienceLevel: z.string().optional(),
  salaryMin: z.coerce.number().optional(),
  salaryMax: z.coerce.number().optional(),
  skills: z.string().optional(),
  sort: z.enum(['newest', 'oldest', 'salary_high', 'salary_low']).default('newest'),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
export type SearchJobsInput = z.infer<typeof searchJobsSchema>;
