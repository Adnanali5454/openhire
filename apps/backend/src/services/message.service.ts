// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { parsePagination } from '../utils/pagination';
import { getIo } from '../sockets/socket-instance';

export class MessageService {
  async getOrCreateConversation(userId1: string, userId2: string) {
    // Schema uses type:'DIRECT' not isGroupChat boolean
    let conversation = await prisma.conversation.findFirst({
      where: {
        type: 'DIRECT',
        participants: {
          every: { userId: { in: [userId1, userId2] } },
        },
      },
      include: {
        participants: {
          include: {
            user: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true, avatarUrl: true } } } },
          },
        },
      },
    });

    // Extra check: ensure conversation has exactly 2 participants (both users)
    if (conversation && conversation.participants.length === 2) {
      const hasUser1 = conversation.participants.some((p) => p.userId === userId1);
      const hasUser2 = conversation.participants.some((p) => p.userId === userId2);
      if (!hasUser1 || !hasUser2) conversation = null;
    }

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          type: 'DIRECT',
          participants: {
            create: [{ userId: userId1 }, { userId: userId2 }],
          },
        },
        include: {
          participants: {
            include: {
              user: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true, avatarUrl: true } } } },
            },
          },
        },
      });
    }

    return conversation;
  }

  async listConversations(userId: string, page: number = 1, limit: number = 20) {
    const { skip } = parsePagination({ page, limit });

    const [conversations, total] = await Promise.all([
      prisma.conversation.findMany({
        where: {
          participants: { some: { userId } },
        },
        skip,
        take: limit,
        include: {
          participants: {
            include: {
              user: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true, avatarUrl: true } } } },
            },
          },
          messages: { orderBy: { createdAt: 'desc' }, take: 1 },
          _count: { select: { messages: true } },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.conversation.count({
        where: { participants: { some: { userId } } },
      }),
    ]);

    return { conversations, total };
  }

  async getMessages(conversationId: string, userId: string, page: number = 1, limit: number = 50) {
    const { skip } = parsePagination({ page, limit });

    // Verify user is participant
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { participants: true },
    });

    if (!conversation || !conversation.participants.some((p) => p.userId === userId)) {
      throw new ForbiddenError('Cannot access conversation');
    }

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { conversationId },
        skip,
        take: limit,
        include: { sender: { select: { id: true, profile: true } } },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.message.count({ where: { conversationId } }),
    ]);

    return { messages, total };
  }

  async sendMessage(conversationId: string, senderId: string, content: string, type: string = 'TEXT', fileUrl?: string) {
    // Verify sender is participant
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { participants: true },
    });

    if (!conversation || !conversation.participants.some((p) => p.userId === senderId)) {
      throw new ForbiddenError('Cannot send message');
    }

    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId,
        content,
        type: type as any,
        fileUrl,
      },
      include: { sender: { select: { id: true, profile: true } } },
    });

    // Update conversation
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    // Emit socket event
    const io = getIo();
    io.to(`conversation:${conversationId}`).emit('new_message', message);

    return message;
  }

  async markConversationRead(conversationId: string, userId: string) {
    const participant = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });

    if (!participant) {
      throw new ForbiddenError('Not a participant');
    }

    return await prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { lastReadAt: new Date() },
    });
  }

  async getUnreadCount(userId: string) {
    const conversations = await prisma.conversation.findMany({
      where: { participants: { some: { userId } } },
      include: {
        messages: {
          where: {
            createdAt: {
              gt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            },
            senderId: { not: userId },
          },
        },
        participants: {
          where: { userId },
        },
      },
    });

    let unreadCount = 0;
    for (const conv of conversations) {
      const lastRead = conv.participants[0]?.lastReadAt || new Date(0);
      unreadCount += conv.messages.filter((m) => m.createdAt > lastRead).length;
    }

    return unreadCount;
  }

  async deleteMessage(messageId: string, userId: string) {
    const message = await prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message || message.senderId !== userId) {
      throw new ForbiddenError('Cannot delete this message');
    }

    await prisma.message.delete({ where: { id: messageId } });
  }
}

export const messageService = new MessageService();
