import Stripe from 'stripe';
import env from './env';

// Return null when Stripe is not configured — callers must guard before use
const stripe: Stripe | null = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, {
      apiVersion: '2024-12-18.acacia' as any,
    })
  : null;

export default stripe;
