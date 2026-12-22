import type { Server, Socket } from 'socket.io';
import prisma from '../config/database';

export async function isParticipant(conversationId: unknown, userId: string): Promise<boolean> {
  if (typeof conversationId !== 'string' || !conversationId || !userId) return false;
  const row = await prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
    select: { id: true },
  });
  return row !== null;
}

const room = (conversationId: string) => `conversation:${conversationId}`;

/** Conversation events. Every one is ignored unless the signed-in user belongs to the conversation. */
export function registerConversationHandlers(io: Server, socket: Socket, userId: string) {
  const forParticipant = (event: string, idOf: (payload: any) => unknown, run: (id: string, payload: any) => unknown) => {
    socket.on(event, async (payload: any) => {
      try {
        const id = idOf(payload);
        if (await isParticipant(id, userId)) await run(id as string, payload);
      } catch (err) {
        console.warn(`[Socket] ${event} failed:`, err);
      }
    });
  };
  const self = (id: unknown) => id;

  forParticipant('join_conversation', self, (id) => socket.join(room(id)));
  forParticipant('send_message', (data) => data?.conversationId, (id, data) =>
    // The sender is always the signed-in user, whatever the payload claims.
    io.to(room(id)).emit('new_message', { ...data, conversationId: id, senderId: userId, sender: undefined })
  );
  forParticipant('typing_start', self, (id) => socket.to(room(id)).emit('user_typing', { userId }));
  forParticipant('typing_stop', self, (id) => socket.to(room(id)).emit('user_stopped_typing', { userId }));
}
