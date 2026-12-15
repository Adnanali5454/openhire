import { Request, Response, NextFunction } from 'express';
import { messageService } from '../services/message.service';

export const getConversations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const result = await messageService.listConversations(req.user!.id, Number(page), Number(limit));
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

// Route alias
export const listConversations = getConversations;

export const getMessages = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const result = await messageService.getMessages(req.params.id || req.params.conversationId, req.user!.id, Number(page), Number(limit));
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const sendMessage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const message = await messageService.sendMessage(req.params.id || req.params.conversationId, req.user!.id, req.body.content);
    res.status(201).json({ success: true, data: message });
  } catch (err) { next(err); }
};

export const startConversation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let recipientId = req.body.recipientId;

    // Support recipientEmail lookup when recipientId is not provided
    if (!recipientId && req.body.recipientEmail) {
      const prisma = (await import('../config/database')).default;
      const recipient = await prisma.user.findUnique({
        where: { email: req.body.recipientEmail },
        select: { id: true },
      });
      if (!recipient) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Recipient not found' } });
      }
      recipientId = recipient.id;
    }

    if (!recipientId) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'recipientId or recipientEmail is required' } });
    }

    const conversation = await messageService.getOrCreateConversation(req.user!.id, recipientId);
    if (req.body.message) {
      await messageService.sendMessage(conversation.id, req.user!.id, req.body.message);
    }
    res.status(201).json({ success: true, data: conversation });
  } catch (err) { next(err); }
};

export const markAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await messageService.markConversationRead(req.params.id || req.params.conversationId, req.user!.id);
    res.json({ success: true });
  } catch (err) { next(err); }
};

// Route alias
export const markConversationRead = markAsRead;

export const getUnreadCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const count = await messageService.getUnreadCount(req.user!.id);
    res.json({ success: true, data: { count } });
  } catch (err) { next(err); }
};
