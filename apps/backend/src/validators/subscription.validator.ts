import { z } from 'zod';

export const createCheckoutSchema = z.object({
  planId: z.string(),
  couponCode: z.string().optional(),
  successUrl: z.string().url(),
  cancelUrl: z.string().url(),
});

export const applyCouponSchema = z.object({
  code: z.string(),
});

export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;
export type ApplyCouponInput = z.infer<typeof applyCouponSchema>;
