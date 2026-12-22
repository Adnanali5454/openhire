import { z } from 'zod';
import { ApplicationStatus } from '@prisma/client';

export const applyToJobSchema = z.object({
  jobId: z.string(),
  resumeId: z.string().optional(),
  coverLetter: z.string().max(5000).optional(),
  screeningAnswers: z.record(z.string(), z.string()).optional(),
});

export const updateApplicationStatusSchema = z.object({
  status: z.nativeEnum(ApplicationStatus),
  rejectionReason: z.string().optional(),
  note: z.string().optional(),
});

export const updateApplicationNotesSchema = z.object({
  recruiterNotes: z.string().optional(),
  internalNotes: z.string().optional(),
});

export const bulkUpdateStatusSchema = z.object({
  applicationIds: z.array(z.string()).min(1),
  status: z.nativeEnum(ApplicationStatus),
  rejectionReason: z.string().optional(),
});

export const withdrawApplicationSchema = z.object({
  reason: z.string().optional(),
});

export type ApplyToJobInput = z.infer<typeof applyToJobSchema>;
export type UpdateApplicationStatusInput = z.infer<typeof updateApplicationStatusSchema>;
export type UpdateApplicationNotesInput = z.infer<typeof updateApplicationNotesSchema>;
export type BulkUpdateStatusInput = z.infer<typeof bulkUpdateStatusSchema>;
export type WithdrawApplicationInput = z.infer<typeof withdrawApplicationSchema>;
