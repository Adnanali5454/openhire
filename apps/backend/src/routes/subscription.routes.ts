import { Router, raw } from 'express';
import { authenticate } from '../middleware/auth';
import * as SubscriptionController from '../controllers/subscription.controller';

const router = Router();

router.get('/plans', SubscriptionController.listPlans);
router.get('/current', authenticate, SubscriptionController.getCurrentSubscription);
// Aliases: GET / and GET /usage both return current subscription
router.get('/', authenticate, SubscriptionController.getCurrentSubscription);
router.get('/usage', authenticate, SubscriptionController.getCurrentSubscription);
router.post('/checkout', authenticate, SubscriptionController.createCheckout);
router.post('/portal', authenticate, SubscriptionController.createPortal);
router.post('/cancel', authenticate, SubscriptionController.cancelSubscription);
router.post('/apply-coupon', authenticate, SubscriptionController.applyCoupon);
router.post('/webhook', raw({ type: 'application/json' }), SubscriptionController.handleWebhook);

export default router;
