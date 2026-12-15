// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError, ConflictError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import transporter from '../config/email';

export class CounselingService {
  // Helper: get CounselorProfile.id from userId
  private async getCounselorProfileId(userId: string): Promise<string | null> {
    const cp = await prisma.counselorProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    return cp?.id ?? null;
  }

  async listCounselors(filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });
    const where: any = { isApproved: true };
    if (filters.specialty) {
      where.specialties = { hasSome: [filters.specialty] };
    }
    const [counselorProfiles, total] = await Promise.all([
      prisma.counselorProfile.findMany({
        where,
        skip,
        take: limit,
        include: { user: { include: { profile: true } } },
      }),
      prisma.counselorProfile.count({ where }),
    ]);
    const counselors = counselorProfiles.map((cp: any) => {
      const { passwordHash, twoFactorSecret, ...safeUser } = cp.user;
      const { user, ...cpWithoutUser } = cp;
      return { ...safeUser, counselorProfile: cpWithoutUser };
    });
    return { counselors, total };
  }

  async getCounselor(id: string) {
    // id may be CounselorProfile.id or User.id
    let cp: any = await prisma.counselorProfile.findUnique({
      where: { id },
      include: { user: { include: { profile: true } } },
    });
    if (!cp) {
      cp = await prisma.counselorProfile.findUnique({
        where: { userId: id },
        include: { user: { include: { profile: true } } },
      });
    }
    if (!cp || !cp.isApproved) throw new NotFoundError('Counselor not found');
    const { passwordHash, twoFactorSecret, ...safeUser } = cp.user;
    const { user, ...cpWithoutUser } = cp;
    return { ...safeUser, counselorProfile: cpWithoutUser };
  }

  async updateCounselorProfile(userId: string, data: any) {
    return await prisma.counselorProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, pricing: data.pricing || {}, ...data },
    });
  }

  async getAvailability(counselorId: string) {
    // counselorId may be User.id or CounselorProfile.id
    let cpId = counselorId;
    const cp = await prisma.counselorProfile.findUnique({ where: { userId: counselorId }, select: { id: true } });
    if (cp) cpId = cp.id;
    return prisma.counselorAvailability.findMany({ where: { counselorId: cpId }, orderBy: { dayOfWeek: 'asc' } });
  }

  async setAvailability(userId: string, slots: Array<{ dayOfWeek: number; startTime: string; endTime: string; isAvailable?: boolean }>) {
    // CounselorAvailability.counselorId → CounselorProfile.id
    let cp = await prisma.counselorProfile.findUnique({ where: { userId } });
    if (!cp) {
      cp = await prisma.counselorProfile.create({ data: { userId, pricing: {} } });
    }
    await prisma.counselorAvailability.deleteMany({ where: { counselorId: cp.id } });
    return prisma.counselorAvailability.createMany({
      data: slots.map((slot) => ({
        counselorId: cp.id,
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
        isAvailable: slot.isAvailable ?? true,
      })),
    });
  }

  async bookSession(clientId: string, counselorUserId: string, data: {
    sessionDate?: Date; scheduledAt?: Date; topic?: string; type?: string;
    notes?: string; clientNotes?: string; durationMins?: number; price?: number;
  }) {
    const cp = await prisma.counselorProfile.findUnique({ where: { userId: counselorUserId } });
    if (!cp) throw new NotFoundError('Counselor not found');

    const scheduledAt = data.scheduledAt || data.sessionDate || new Date();
    const sessionType = data.type || data.topic || 'career_advice';
    const dayOfWeek = scheduledAt.getDay();
    const timeStr = scheduledAt.toTimeString().substring(0, 5);

    const availability = await prisma.counselorAvailability.findFirst({
      where: { counselorId: cp.id, dayOfWeek, startTime: { lte: timeStr }, endTime: { gte: timeStr }, isAvailable: true },
    });
    if (!availability) throw new ConflictError('Counselor not available at this time');

    const pricing = cp.pricing as any || {};
    const price = data.price ?? pricing[sessionType] ?? 0;

    const session = await prisma.counselingSession.create({
      data: {
        clientId,
        counselorId: cp.id,
        type: sessionType,
        scheduledAt,
        durationMins: data.durationMins ?? 60,
        price,
        clientNotes: data.clientNotes || data.notes,
        status: 'PENDING',
      },
    });

    const [client, counselor] = await Promise.all([
      prisma.user.findUnique({ where: { id: clientId } }),
      prisma.user.findUnique({ where: { id: cp.userId } }),
    ]);
    // Fire-and-forget email notifications — do not block the response
    if (client) { transporter.sendMail({ to: client.email, subject: 'Counseling session scheduled', html: `<p>Your session is scheduled for ${scheduledAt.toISOString()}</p>` }).catch(() => {}); }
    if (counselor) { transporter.sendMail({ to: counselor.email, subject: 'New counseling session booked', html: `<p>New session booked for ${scheduledAt.toISOString()}</p>` }).catch(() => {}); }
    return session;
  }

  async listSessions(userId: string, role: string, filters: any, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });
    const where: any = {};

    if (role === 'CAREER_COUNSELOR') {
      const cpId = await this.getCounselorProfileId(userId);
      if (!cpId) return { sessions: [], total: 0 };
      where.counselorId = cpId;
    } else if (role === 'JOB_SEEKER') {
      where.clientId = userId;
    }

    if (filters.status) where.status = String(filters.status).toUpperCase();

    const [sessions, total] = await Promise.all([
      prisma.counselingSession.findMany({
        where, skip, take: limit,
        include: {
          client: { include: { profile: true } },
          counselor: { include: { user: { include: { profile: true } } } },
        },
        orderBy: { scheduledAt: 'asc' },
      }),
      prisma.counselingSession.count({ where }),
    ]);
    const safeSessions = sessions.map((s: any) => {
      const result = { ...s };
      if (result.client) {
        const { passwordHash, twoFactorSecret, ...safeClient } = result.client;
        result.client = safeClient;
      }
      if (result.counselor?.user) {
        const { passwordHash, twoFactorSecret, ...safeCounselorUser } = result.counselor.user;
        result.counselor = { ...result.counselor, user: safeCounselorUser };
      }
      return result;
    });
    return { sessions: safeSessions, total };
  }

  async getSession(id: string, userId: string) {
    const session = await prisma.counselingSession.findUnique({
      where: { id },
      include: {
        client: { include: { profile: true } },
        counselor: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!session) throw new NotFoundError('Session not found');
    const isClient = session.clientId === userId;
    const isCounselor = session.counselor?.userId === userId;
    if (!isClient && !isCounselor) throw new ForbiddenError('Cannot access session');
    const result = { ...session } as any;
    if (result.client) {
      const { passwordHash, twoFactorSecret, ...safeClient } = result.client;
      result.client = safeClient;
    }
    if (result.counselor?.user) {
      const { passwordHash, twoFactorSecret, ...safeCounselorUser } = result.counselor.user;
      result.counselor = { ...result.counselor, user: safeCounselorUser };
    }
    return result;
  }

  async updateSessionStatus(id: string, userId: string, status: string) {
    const session = await prisma.counselingSession.findUnique({ where: { id }, include: { counselor: true } });
    if (!session) throw new NotFoundError('Session not found');
    const isCounselor = session.counselor?.userId === userId;
    const isClient = session.clientId === userId;
    if (!isCounselor && !isClient) throw new ForbiddenError('Cannot update session');
    return prisma.counselingSession.update({ where: { id }, data: { status: status.toUpperCase() as any } });
  }

  async addSessionNotes(id: string, counselorUserId: string, notes: string, recommendations?: string) {
    const session = await prisma.counselingSession.findUnique({ where: { id }, include: { counselor: true } });
    if (!session) throw new NotFoundError('Session not found');
    if (session.counselor?.userId !== counselorUserId) throw new ForbiddenError('Cannot add notes');
    return prisma.counselingSession.update({ where: { id }, data: { sessionNotes: notes, recommendations } });
  }

  async completeSession(id: string, counselorUserId: string) {
    const session = await prisma.counselingSession.findUnique({ where: { id }, include: { counselor: true } });
    if (!session) throw new NotFoundError('Session not found');
    if (session.counselor?.userId !== counselorUserId) throw new ForbiddenError('Cannot complete session');
    return prisma.counselingSession.update({ where: { id }, data: { status: 'COMPLETED', completedAt: new Date() } });
  }

  async submitReview(sessionId: string, clientId: string, data: { rating: number; comment: string }) {
    const session = await prisma.counselingSession.findUnique({ where: { id: sessionId } });
    if (!session) throw new NotFoundError('Session not found');
    if (session.clientId !== clientId) throw new ForbiddenError('Cannot submit review');
    // CounselorReview: counselorId → CounselorProfile.id, reviewerId → User.id
    return prisma.counselorReview.create({
      data: {
        sessionId,
        reviewerId: clientId,
        counselorId: session.counselorId,
        rating: data.rating,
        comment: data.comment,
      },
    });
  }

  async getCounselorEarnings(userId: string) {
    const cp = await prisma.counselorProfile.findUnique({ where: { userId } });
    if (!cp) return { totalEarnings: 0, monthlyEarnings: 0, completedSessions: 0, thisMonthSessions: 0 };

    const sessions = await prisma.counselingSession.findMany({ where: { counselorId: cp.id, status: 'COMPLETED' } });
    const totalEarnings = sessions.reduce((sum: number, s: any) => sum + (s.price || 0), 0);
    const now = new Date();
    const thisMonth = sessions.filter((s: any) => s.scheduledAt.getMonth() === now.getMonth() && s.scheduledAt.getFullYear() === now.getFullYear());
    const monthlyEarnings = thisMonth.reduce((sum: number, s: any) => sum + (s.price || 0), 0);

    return { totalEarnings, monthlyEarnings, completedSessions: sessions.length, thisMonthSessions: thisMonth.length };
  }

  async getCounselorProfile(userId: string) {
    const cp = await prisma.counselorProfile.findUnique({
      where: { userId },
      include: { user: { include: { profile: true } } },
    });
    if (cp?.user) {
      const { passwordHash, twoFactorSecret, ...safeUser } = cp.user as any;
      return { ...cp, user: safeUser };
    }
    return cp;
  }
}

export const counselingService = new CounselingService();
