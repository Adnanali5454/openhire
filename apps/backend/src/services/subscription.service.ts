// @ts-nocheck
import prisma from '../config/database';
import { NotFoundError, ConflictError } from '../utils/errors';
import env from '../config/env';
import stripe from '../config/stripe';

export class SubscriptionService {
  async listPlans() {
    const plans = await prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });
    return plans;
  }

  async getCurrentSubscription(userId: string) {
    const subscription = await prisma.userSubscription.findUnique({
      where: { userId },
      include: { plan: true },
    });
    return subscription;
  }

  async createCheckoutSession(userId: string, planId: string, couponCode?: string) {
    const [user, plan] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.subscriptionPlan.findUnique({ where: { id: planId } }),
    ]);

    if (!user) throw new NotFoundError('User not found');
    if (!plan) throw new NotFoundError('Plan not found');

    let discountAmount = 0;
    if (couponCode) {
      const coupon = await prisma.discountCode.findUnique({ where: { code: couponCode } });
      if (!coupon || !coupon.isActive || (coupon.expiresAt && coupon.expiresAt < new Date())) {
        throw new ConflictError('Invalid coupon code');
      }
      discountAmount = coupon.type === 'PERCENTAGE'
        ? (plan.price * coupon.value) / 100
        : coupon.value;
    }

    if (!stripe) {
      throw new Error('Stripe not configured');
    }

    const session = await stripe.checkout.sessions.create({
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: plan.name },
            unit_amount: Math.max(Math.round((plan.price - discountAmount) * 100), 0),
            recurring: { interval: plan.interval as any || 'month' },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${env.CLIENT_BASE_URL}/billing?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.CLIENT_BASE_URL}/billing`,
      metadata: { userId, planId, couponCode: couponCode || '' },
    });

    return { sessionId: session.id, url: session.url };
  }

  async createPortalSession(userId: string) {
    const subscription = await prisma.userSubscription.findUnique({ where: { userId } });
    if (!subscription || !subscription.stripeCustomerId) {
      throw new NotFoundError('No billing found');
    }
    if (!stripe) throw new Error('Stripe not configured');

    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${env.CLIENT_BASE_URL}/billing`,
    });
    return { url: session.url };
  }

  async cancelSubscription(userId: string) {
    const subscription = await prisma.userSubscription.findUnique({ where: { userId } });
    if (!subscription || !subscription.stripeSubscriptionId) {
      throw new NotFoundError('No active subscription');
    }
    if (stripe) {
      await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
    }
    return await prisma.userSubscription.update({
      where: { userId },
      data: { status: 'CANCELLED', cancelAtPeriodEnd: true },
    });
  }

  async applyCoupon(userId: string, code: string) {
    const coupon = await prisma.discountCode.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive || (coupon.expiresAt && coupon.expiresAt < new Date())) {
      throw new ConflictError('Invalid coupon code');
    }
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      throw new ConflictError('Coupon usage limit reached');
    }
    await prisma.discountCode.update({
      where: { code },
      data: { usedCount: { increment: 1 } },
    });
    return coupon;
  }

  async handleWebhook(event: any) {
    switch (event.type) {
      case 'checkout.session.completed':
        return this.handleCheckoutCompleted(event.data.object);
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = event.data.object;
        await prisma.userSubscription.updateMany({
          where: { stripeSubscriptionId: sub.id },
          data: {
            status: sub.status.toUpperCase() as any,
            currentPeriodStart: new Date(sub.current_period_start * 1000),
            currentPeriodEnd: new Date(sub.current_period_end * 1000),
            cancelAtPeriodEnd: sub.cancel_at_period_end,
          },
        });
        break;
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        await prisma.userSubscription.updateMany({
          where: { stripeSubscriptionId: sub.id },
          data: { status: 'CANCELLED' },
        });
        break;
      }
      case 'invoice.paid':
        return this.handleInvoicePaid(event.data.object);
      case 'invoice.payment_failed':
        return this.handleInvoiceFailed(event.data.object);
    }
  }

  private async handleCheckoutCompleted(session: any) {
    const { userId, planId } = session.metadata;
    if (!userId || !planId) return;

    await prisma.userSubscription.upsert({
      where: { userId },
      update: {
        planId,
        stripeSubscriptionId: session.subscription,
        stripeCustomerId: session.customer,
        status: 'ACTIVE',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      create: {
        userId,
        planId,
        stripeSubscriptionId: session.subscription,
        stripeCustomerId: session.customer,
        status: 'ACTIVE',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });
  }

  private async handleInvoicePaid(invoice: any) {
    if (!invoice.subscription) return;
    await prisma.userSubscription.updateMany({
      where: { stripeSubscriptionId: invoice.subscription },
      data: { status: 'ACTIVE' },
    });
  }

  private async handleInvoiceFailed(invoice: any) {
    if (!invoice.subscription) return;
    await prisma.userSubscription.updateMany({
      where: { stripeSubscriptionId: invoice.subscription },
      data: { status: 'PAST_DUE' },
    });
  }

  private async handleSubscriptionDeleted(subscription: any) {
    await prisma.userSubscription.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: { status: 'CANCELLED' },
    });
  }

  async getFeatureLimits(userId: string): Promise<{
    activeJobs: number;
    applicationsPerMonth: number;
    candidateSearch: boolean;
    premiumListings: boolean;
  }> {
    const defaults = {
      activeJobs: 2,
      applicationsPerMonth: 20,
      candidateSearch: false,
      premiumListings: false,
    };

    try {
      const subscription = await this.getCurrentSubscription(userId);
      if (!subscription || subscription.status !== 'ACTIVE') return defaults;

      const limits = (subscription.plan?.limits as any) || {};
      const features = (subscription.plan?.features as any) || {};

      return {
        activeJobs: limits.activeJobs || defaults.activeJobs,
        applicationsPerMonth: limits.applicationsPerMonth || defaults.applicationsPerMonth,
        candidateSearch: features.candidateSearch || defaults.candidateSearch,
        premiumListings: features.premiumListings || defaults.premiumListings,
      };
    } catch {
      return defaults;
    }
  }

  async checkFeatureAccess(userId: string, feature: string): Promise<boolean> {
    const limits = await this.getFeatureLimits(userId);
    const featureMap: Record<string, keyof typeof limits> = {
      candidateSearch: 'candidateSearch',
      premiumListings: 'premiumListings',
    };
    if (featureMap[feature]) return limits[featureMap[feature]] as boolean;
    return true;
  }

  async ensureSubscriptionExists(userId: string) {
    let subscription = await prisma.userSubscription.findUnique({ where: { userId } });
    if (!subscription) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      const freePlan = await prisma.subscriptionPlan.findFirst({
        where: { tier: 'FREE', role: user?.role || 'JOB_SEEKER' },
      });
      if (freePlan) {
        subscription = await prisma.userSubscription.create({
          data: {
            userId,
            planId: freePlan.id,
            status: 'ACTIVE',
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          },
        });
      }
    }
    return subscription;
  }
}

export const subscriptionService = new SubscriptionService();
