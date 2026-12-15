import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import * as MessageController from '../controllers/message.controller';

const router = Router();

router.get('/unread-count', authenticate, MessageController.getUnreadCount);
router.get('/conversations', authenticate, MessageController.listConversations);
router.post('/conversations', authenticate, MessageController.startConversation);
router.get('/conversations/:id/messages', authenticate, MessageController.getMessages);
router.post('/conversations/:id/messages', authenticate, MessageController.sendMessage);
router.put('/conversations/:id/read', authenticate, MessageController.markConversationRead);

export default router;
