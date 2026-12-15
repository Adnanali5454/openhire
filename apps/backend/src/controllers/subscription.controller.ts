import { Request, Response, NextFunction } from 'express';
import { subscriptionService } from '../services/subscription.service';

export class SubscriptionController {
  async listPlans(req: Request, res: Response, next: NextFunction) {
    try {
      const plans = await subscriptionService.listPlans();
      res.json({ success: true, data: plans });
    } catch (error) {
      next(error);
    }
  }

  async getCurrentSubscription(req: Request, res: Response, next: NextFunction) {
    try {
      const subscription = await subscriptionService.getCurrentSubscription(req.user!.id);
      res.json({ success: true, data: subscription });
    } catch (error) {
      next(error);
    }
  }

  async createCheckoutSession(req: Request, res: Response, next: NextFunction) {
    try {
      if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === '' || process.env.STRIPE_SECRET_KEY === 'sk_test_your_key_here') {
        return res.status(503).json({ success: false, error: { code: 'STRIPE_NOT_CONFIGURED', message: 'Payment processing is not configured yet. Please contact support.' } });
      }
      const { planId, couponCode } = req.body;
      const session = await subscriptionService.createCheckoutSession(req.user!.id, planId, couponCode);
      res.json({ success: true, data: session });
    } catch (error) {
      next(error);
    }
  }

  async createPortalSession(req: Request, res: Response, next: NextFunction) {
    try {
      const session = await subscriptionService.createPortalSession(req.user!.id);
      res.json({ success: true, data: session });
    } catch (error) {
      next(error);
    }
  }

  async cancelSubscription(req: Request, res: Response, next: NextFunction) {
    try {
      const subscription = await subscriptionService.cancelSubscription(req.user!.id);
      res.json({ success: true, data: subscription });
    } catch (error) {
      next(error);
    }
  }

  async applyCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const { code } = req.body;
      const coupon = await subscriptionService.applyCoupon(req.user!.id, code);
      res.json({ success: true, data: coupon });
    } catch (error) {
      next(error);
    }
  }

  async handleWebhook(req: Request, res: Response, next: NextFunction) {
    try {
      const stripe = (await import('../config/stripe')).default;
      const env = (await import('../config/env')).default;
      const sig = req.headers['stripe-signature'] as string | undefined;

      let event: any;
      if (stripe && env.STRIPE_WEBHOOK_SECRET && sig) {
        // Verify the signature against the raw body (Buffer preserved in app.ts)
        try {
          event = stripe.webhooks.constructEvent(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
        } catch (err: any) {
          return res.status(400).json({
            success: false,
            error: { code: 'INVALID_SIGNATURE', message: `Webhook signature verification failed: ${err.message}` },
          });
        }
      } else {
        // No webhook secret configured — parse the raw buffer so handlers still run in dev
        event = Buffer.isBuffer(req.body) ? JSON.parse(req.body.toString('utf8')) : req.body;
      }

      await subscriptionService.handleWebhook(event);
      res.json({ received: true });
    } catch (error) {
      next(error);
    }
  }

  async getFeatureLimits(req: Request, res: Response, next: NextFunction) {
    try {
      const limits = await subscriptionService.getFeatureLimits(req.user!.id);
      res.json({ success: true, data: limits });
    } catch (error) {
      next(error);
    }
  }

  async checkFeatureAccess(req: Request, res: Response, next: NextFunction) {
    try {
      const { feature } = req.params;
      const hasAccess = await subscriptionService.checkFeatureAccess(req.user!.id, feature);
      res.json({ success: true, data: { hasAccess } });
    } catch (error) {
      next(error);
    }
  }
}

export const subscriptionController = new SubscriptionController();

// Named exports for route compatibility
export const listPlans = subscriptionController.listPlans.bind(subscriptionController);
export const getCurrentSubscription = subscriptionController.getCurrentSubscription.bind(subscriptionController);
export const createCheckout = subscriptionController.createCheckoutSession.bind(subscriptionController);
export const createPortal = subscriptionController.createPortalSession.bind(subscriptionController);
export const cancelSubscription = subscriptionController.cancelSubscription.bind(subscriptionController);
export const applyCoupon = subscriptionController.applyCoupon.bind(subscriptionController);
export const handleWebhook = subscriptionController.handleWebhook.bind(subscriptionController);
