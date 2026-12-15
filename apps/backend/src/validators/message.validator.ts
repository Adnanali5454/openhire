import { z } from 'zod';
import { MessageType } from '@prisma/client';

export const startConversationSchema = z.object({
  participantIds: z.array(z.string()).min(1),
  name: z.string().optional(),
  type: z.enum(['DIRECT', 'GROUP']).default('DIRECT'),
});

export const sendMessageSchema = z.object({
  conversationId: z.string(),
  content: z.string().min(1),
  type: z.nativeEnum(MessageType).default('TEXT'),
  fileUrl: z.string().optional(),
  fileName: z.string().optional(),
});

export type StartConversationInput = z.infer<typeof startConversationSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
