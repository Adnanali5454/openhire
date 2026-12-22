import { z } from 'zod';
import { CompanyMemberRole } from '@prisma/client';

export const createCompanySchema = z.object({
  name: z.string().min(2),
  website: z.string().url().optional(),
  industry: z.string().optional(),
  size: z.string().optional(),
  description: z.string().max(5000).optional(),
  culture: z.string().max(5000).optional(),
  location: z.string().optional(),
  benefits: z.array(z.string()).optional(),
  socialLinks: z.record(z.string(), z.string()).optional(),
});

export const updateCompanySchema = z.object({
  name: z.string().min(2).optional(),
  website: z.string().url().optional(),
  industry: z.string().optional(),
  size: z.string().optional(),
  description: z.string().max(5000).optional(),
  culture: z.string().max(5000).optional(),
  location: z.string().optional(),
  benefits: z.array(z.string()).optional(),
  socialLinks: z.record(z.string(), z.string()).optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email(),
  role: z.nativeEnum(CompanyMemberRole).default('RECRUITER'),
});

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
