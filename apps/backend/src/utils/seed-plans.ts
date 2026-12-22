import type { Role, SubscriptionTier } from '@prisma/client';
import prisma from '../config/database';

const PLANS: Array<{ tier: SubscriptionTier; role: Role; name: string; price: number; features: object; limits: object }> = [
  { tier: 'FREE', role: 'JOB_SEEKER', name: 'Free', price: 0, features: { jobAlerts: true, savedJobs: true, basicProfile: true, standardResume: true }, limits: { applicationsPerMonth: 20, savedJobs: 50, resumes: 1, aiMatches: 0 } },
  { tier: 'PRO', role: 'JOB_SEEKER', name: 'Pro', price: 9.99, features: { jobAlerts: true, savedJobs: true, basicProfile: true, standardResume: true, aiOptimization: true, coverLetterBuilder: true, interviewPrep: true }, limits: { applicationsPerMonth: 100, savedJobs: 500, resumes: 5, aiMatches: 50 } },
  { tier: 'PREMIUM', role: 'JOB_SEEKER', name: 'Premium', price: 19.99, features: { jobAlerts: true, savedJobs: true, basicProfile: true, standardResume: true, aiOptimization: true, coverLetterBuilder: true, interviewPrep: true, prioritySupport: true, profileBoost: true }, limits: { applicationsPerMonth: -1, savedJobs: -1, resumes: 20, aiMatches: 200 } },
  { tier: 'FREE', role: 'RECRUITER', name: 'Free', price: 0, features: { postJobs: true, basicReporting: true }, limits: { activeJobs: 2, applicantDatabase: 0, integrations: 0 } },
  { tier: 'PRO', role: 'RECRUITER', name: 'Pro', price: 49.99, features: { postJobs: true, basicReporting: true, advancedSearch: true, aiRanking: true, videoInterviews: true, bulkOperations: true }, limits: { activeJobs: 10, applicantDatabase: 5000, integrations: 5 } },
  { tier: 'BUSINESS', role: 'RECRUITER', name: 'Business', price: 149.99, features: { postJobs: true, basicReporting: true, advancedSearch: true, aiRanking: true, videoInterviews: true, bulkOperations: true, customPipeline: true, apiAccess: true }, limits: { activeJobs: 50, applicantDatabase: 50000, integrations: 20 } },
  { tier: 'FREE', role: 'CAREER_COUNSELOR', name: 'Counselor Free', price: 0, features: { sessions: true }, limits: { sessionsPerMonth: 10 } },
  { tier: 'PRO', role: 'CAREER_COUNSELOR', name: 'Counselor Pro', price: 29.99, features: { sessions: true, analytics: true, marketing: true }, limits: { sessionsPerMonth: 100 } },
];

/**
 * Creates the subscription plans every installation needs. Safe to run again: existing plans are left alone.
 * Returns the plan ids keyed by `TIER_ROLE`.
 */
export async function seedPlans(): Promise<Record<string, string>> {
  const ids: Record<string, string> = {};
  for (const p of PLANS) {
    const plan = await prisma.subscriptionPlan.upsert({
      where: { tier_role: { tier: p.tier, role: p.role } },
      update: {},
      create: { ...p, interval: 'month' },
    });
    ids[`${p.tier}_${p.role}`] = plan.id;
  }
  return ids;
}
