// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import { getIo } from '../sockets/socket-instance';
import transporter from '../config/email';

export class NotificationService {
  async createNotification(userId: string, type: string, title: string, message: string, data?: any) {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        data: data || {},
      },
    });

    // Emit socket event
    const io = getIo();
    io.to(`user:${userId}`).emit('notification', notification);

    return notification;
  }

  async listNotifications(userId: string, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.count({ where: { userId } }),
    ]);

    return { notifications, total };
  }

  async getUnreadCount(userId: string) {
    // Schema uses isRead: Boolean (no readAt field)
    const count = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    return count;
  }

  async markRead(notificationId: string, userId: string) {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification || notification.userId !== userId) {
      throw new ForbiddenError('Cannot update this notification');
    }

    return await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  async markAllRead(userId: string) {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async getPreferences(userId: string) {
    const prefs = await prisma.notificationPreference.findMany({
      where: { userId },
    });
    return prefs;
  }

  async updatePreferences(userId: string, preferences: Array<{ type: string; inApp?: boolean; email?: boolean; push?: boolean }>) {
    const results = [];
    for (const pref of preferences) {
      const result = await prisma.notificationPreference.upsert({
        where: { userId_type: { userId, type: pref.type as any } },
        update: {
          ...(pref.inApp !== undefined && { inApp: pref.inApp }),
          ...(pref.email !== undefined && { email: pref.email }),
          ...(pref.push !== undefined && { push: pref.push }),
        },
        create: {
          userId,
          type: pref.type as any,
          inApp: pref.inApp ?? true,
          email: pref.email ?? true,
          push: pref.push ?? false,
        },
      });
      results.push(result);
    }
    return results;
  }

  async sendEmailNotification(userId: string, subject: string, html: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    // Check if user has email enabled for system alerts
    const pref = await prisma.notificationPreference.findFirst({
      where: { userId, type: 'SYSTEM_ALERT' },
    });

    // Default to true if no preference set
    const emailEnabled = pref ? pref.email : true;

    if (emailEnabled) {
      await transporter.sendMail({ to: user.email, subject, html });
    }
  }
}

export const notificationService = new NotificationService();
