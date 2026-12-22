import type { User } from '@prisma/client';
import prisma from '../config/database';
import env from '../config/env';
import { comparePassword, hashPassword } from './hash';
import { seedPlans } from './seed-plans';

/** Passwords that were published in this repository's example files. */
const PUBLISHED_PASSWORDS = new Set(['ChooseAStrongPasswordHere123!', 'YourSecurePassword123!', 'Password123!']);

export function adminPasswordProblem(password: string): string | null {
  if (PUBLISHED_PASSWORDS.has(password)) return 'it is an example value from the documentation';
  if (password.length < 12) return 'it is shorter than 12 characters';
  return null;
}

export async function createAdmin(email: string, password: string, planId: string): Promise<User> {
  const problem = adminPasswordProblem(password);
  if (problem) throw new Error(`ADMIN_PASSWORD was not accepted: ${problem}`);
  const start = new Date();
  return prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(password),
      role: 'ADMIN',
      emailVerified: true,
      status: 'ACTIVE',
      profile: { create: { firstName: 'Admin', lastName: 'User' } },
      subscription: {
        create: {
          planId,
          status: 'ACTIVE',
          currentPeriodStart: start,
          currentPeriodEnd: new Date(start.getTime() + 30 * 86_400_000),
        },
      },
    },
  });
}

/** Creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD. Does nothing once any admin exists. */
export async function ensureAdmin(): Promise<User | null> {
  const existing = await prisma.user.findMany({ where: { role: 'ADMIN' }, select: { email: true, passwordHash: true } });
  if (existing.length > 0) {
    // Earlier versions created this account with a published password on first start.
    const demo = existing.find((u) => u.email === 'admin@example.com');
    if (demo?.passwordHash && (await comparePassword('Password123!', demo.passwordHash))) {
      console.warn('[SECURITY WARNING] admin@example.com still has the published demo password. Change it now.');
    }
    return null;
  }
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    console.warn('[Startup] No admin account yet. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart, to create one.');
    return null;
  }
  const plans = await seedPlans();
  const admin = await createAdmin(env.ADMIN_EMAIL.trim().toLowerCase(), env.ADMIN_PASSWORD, plans['FREE_JOB_SEEKER']);
  console.log(`[Startup] Created the first admin account: ${admin.email}`);
  return admin;
}
