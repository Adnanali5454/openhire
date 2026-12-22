import { z } from 'zod';

export const updateCounselorProfileSchema = z.object({
  bio: z.string().max(1000).optional(),
  specialties: z.array(z.string()).optional(),
  credentials: z.array(z.string()).optional(),
  yearsExperience: z.number().optional(),
  pricing: z.record(z.string(), z.number()).optional(),
});

export const setAvailabilitySchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string(),
  endTime: z.string(),
  isAvailable: z.boolean().default(true),
  bufferMinutes: z.number().default(15),
});

export const bookSessionSchema = z.object({
  counselorId: z.string(),
  type: z.enum(['resume_review', 'career_advice', 'interview_prep', 'salary_negotiation']),
  scheduledAt: z.coerce.date(),
  durationMins: z.number().default(60),
  clientNotes: z.string().optional(),
});

export type UpdateCounselorProfileInput = z.infer<typeof updateCounselorProfileSchema>;
export type SetAvailabilityInput = z.infer<typeof setAvailabilitySchema>;
export type BookSessionInput = z.infer<typeof bookSessionSchema>;
