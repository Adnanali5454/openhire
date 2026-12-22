import { z } from 'zod';
import { InterviewType, InterviewStatus, Recommendation } from '@prisma/client';

export const scheduleInterviewSchema = z.object({
  applicationId: z.string(),
  type: z.nativeEnum(InterviewType).default('VIDEO'),
  scheduledAt: z.coerce.date(),
  durationMinutes: z.number().default(60),
  meetingLink: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
  panelists: z.array(z.string()).optional(),
});

export const updateInterviewSchema = z.object({
  type: z.nativeEnum(InterviewType).optional(),
  scheduledAt: z.coerce.date().optional(),
  durationMinutes: z.number().optional(),
  meetingLink: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
});

export const updateInterviewStatusSchema = z.object({
  status: z.nativeEnum(InterviewStatus),
});

export const submitFeedbackSchema = z.object({
  scores: z.record(z.string(), z.number().min(1).max(5)),
  strengths: z.string().optional(),
  concerns: z.string().optional(),
  recommendation: z.nativeEnum(Recommendation),
  overallRating: z.number().min(1).max(5),
});

export type ScheduleInterviewInput = z.infer<typeof scheduleInterviewSchema>;
export type UpdateInterviewInput = z.infer<typeof updateInterviewSchema>;
export type UpdateInterviewStatusInput = z.infer<typeof updateInterviewStatusSchema>;
export type SubmitFeedbackInput = z.infer<typeof submitFeedbackSchema>;
