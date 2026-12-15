import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import authController from '../controllers/auth.controller';
import { verifyToken } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { authLimiter } from '../middleware/rateLimiter';
import passport from '../config/oauth';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import prisma from '../config/database';
import env from '../config/env';
import { twoFactor } from '../services/twofa.service';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  changePasswordSchema,
} from '../validators/auth.validator';

const router = Router();

const refreshSchema = z.object({ refreshToken: z.string().min(1, 'Refresh token required') });

// Public routes
router.post('/register', authLimiter, validate(registerSchema), (req: Request, res: Response, next: NextFunction) =>
  authController.register(req, res, next)
);

router.post('/login', authLimiter, validate(loginSchema), (req: Request, res: Response, next: NextFunction) =>
  authController.login(req, res, next)
);

router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), (req: Request, res: Response, next: NextFunction) =>
  authController.forgotPassword(req, res, next)
);

router.post('/reset-password', authLimiter, validate(resetPasswordSchema), (req: Request, res: Response, next: NextFunction) =>
  authController.resetPassword(req, res, next)
);

router.post('/verify-email', authLimiter, validate(verifyEmailSchema), (req: Request, res: Response, next: NextFunction) =>
  authController.verifyEmail(req, res, next)
);

router.post('/resend-verification', authLimiter, validate(resendVerificationSchema), (req: Request, res: Response, next: NextFunction) =>
  authController.resendVerificationEmail(req, res, next)
);

// Alias for frontend compatibility
router.post('/resend-otp', authLimiter, validate(resendVerificationSchema), (req: Request, res: Response, next: NextFunction) =>
  authController.resendVerificationEmail(req, res, next)
);

// ─── Google OAuth ──────────────────────────────────────────────────────────
router.get('/google', (req: Request, res: Response, next: NextFunction) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.redirect(`${env.CLIENT_BASE_URL}/sign-in?error=google_not_configured`);
  }
  passport.authenticate('google', {
    scope: ['openid', 'email', 'profile'],
    accessType: 'offline',
    prompt: 'consent',
  } as any)(req, res, next);
});

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${env.CLIENT_BASE_URL}/sign-in?error=oauth_failed` }),
  async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (!user) return res.redirect(`${env.CLIENT_BASE_URL}/sign-in?error=oauth_failed`);

      const accessToken = generateAccessToken({
        id: user.id,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      });
      const refreshToken = generateRefreshToken({
        id: user.id,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      });

      await prisma.refreshToken.create({
        data: {
          userId: user.id,
          token: refreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });

      // Store tokens in Redis under a one-time code (60s TTL) — never expose JWTs in URL
      const { v4: uuidv4 } = require('uuid');
      const redis = require('../config/redis').default;
      const oauthCode = uuidv4();
      await redis.set(
        `oauth:code:${oauthCode}`,
        JSON.stringify({ accessToken, refreshToken, role: user.role }),
        'EX',
        60 // 60 seconds — frontend must exchange immediately
      );
      return res.redirect(`${env.CLIENT_BASE_URL}/auth/callback?code=${oauthCode}`);
    } catch (error) {
      return res.redirect(`${env.CLIENT_BASE_URL}/sign-in?error=oauth_failed`);
    }
  }
);

// One-time OAuth code exchange — frontend POSTs the code, receives tokens
router.post('/oauth/exchange', async (req: Request, res: Response) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ success: false, error: { code: 'MISSING_CODE', message: 'OAuth code is required' } });
  }
  try {
    const redis = require('../config/redis').default;
    const key = `oauth:code:${code}`;
    const raw = await redis.get(key);
    if (!raw) {
      return res.status(401).json({ success: false, error: { code: 'INVALID_OR_EXPIRED_CODE', message: 'OAuth code is invalid or has expired. Please sign in again.' } });
    }
    // Delete immediately — one-time use
    await redis.del(key);
    const payload = JSON.parse(raw);
    return res.json({ success: true, data: payload });
  } catch (err) {
    return res.status(500).json({ success: false, error: { code: 'EXCHANGE_FAILED', message: 'Token exchange failed' } });
  }
});

// Protected routes
router.get('/me', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  authController.getMe(req, res, next)
);

router.post('/logout', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  authController.logout(req, res, next)
);

router.post('/refresh-tokens', validate(refreshSchema), (req: Request, res: Response, next: NextFunction) =>
  authController.refreshTokens(req, res, next)
);

router.post('/change-password', verifyToken, validate(changePasswordSchema), (req: Request, res: Response, next: NextFunction) =>
  authController.changePassword(req, res, next)
);

// ─── Two-Factor Authentication (TOTP) ───────────────────────────────────────
// Start setup: generate + store a secret (not yet enabled), return otpauth URL.
router.post('/2fa/enable', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
    if (!user) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'User not found' } });
    const secret = twoFactor.generateSecret();
    await prisma.user.update({ where: { id: userId }, data: { twoFactorSecret: secret } });
    return res.json({ success: true, data: { secret, otpauthUrl: twoFactor.otpauthUrl(user.email, secret) } });
  } catch (err) { return next(err); }
});

// Confirm setup: verify the first code, then mark 2FA enabled.
router.post('/2fa/verify', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const { code } = req.body;
    if (!code) return res.status(400).json({ success: false, error: { code: 'MISSING_CODE', message: 'Authentication code is required' } });
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { twoFactorSecret: true } });
    if (!user?.twoFactorSecret) return res.status(400).json({ success: false, error: { code: 'NOT_INITIALIZED', message: 'Start 2FA setup first' } });
    if (!twoFactor.verify(code, user.twoFactorSecret)) return res.status(401).json({ success: false, error: { code: 'INVALID_CODE', message: 'Invalid authentication code' } });
    await prisma.user.update({ where: { id: userId }, data: { twoFactorEnabled: true } });
    return res.json({ success: true, data: { enabled: true } });
  } catch (err) { return next(err); }
});

router.post('/2fa/disable', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const { code } = req.body;
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { twoFactorSecret: true, twoFactorEnabled: true } });
    if (user?.twoFactorEnabled && user.twoFactorSecret) {
      if (!code || !twoFactor.verify(code, user.twoFactorSecret)) {
        return res.status(401).json({ success: false, error: { code: 'INVALID_CODE', message: 'Enter a valid code to disable 2FA' } });
      }
    }
    await prisma.user.update({ where: { id: userId }, data: { twoFactorEnabled: false, twoFactorSecret: null } });
    return res.json({ success: true, data: { enabled: false } });
  } catch (err) { return next(err); }
});

// Second login step: exchange the 2FA challenge tempToken + code for real tokens.
router.post('/2fa/login', authLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tempToken, code } = req.body;
    if (!tempToken || !code) return res.status(400).json({ success: false, error: { code: 'MISSING_FIELDS', message: 'tempToken and code are required' } });
    const jwt = require('jsonwebtoken');
    let payload: any;
    try { payload = jwt.verify(tempToken, env.JWT_ACCESS_SECRET); }
    catch { return res.status(401).json({ success: false, error: { code: 'CHALLENGE_EXPIRED', message: 'Your 2FA challenge expired. Please sign in again.' } }); }
    if (!payload?.twofa || !payload?.sub) return res.status(401).json({ success: false, error: { code: 'INVALID_CHALLENGE', message: 'Invalid 2FA challenge' } });
    const user = await prisma.user.findUnique({ where: { id: payload.sub }, include: { profile: true } });
    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) return res.status(401).json({ success: false, error: { code: 'INVALID_CHALLENGE', message: 'Invalid 2FA challenge' } });
    if (!twoFactor.verify(code, user.twoFactorSecret)) return res.status(401).json({ success: false, error: { code: 'INVALID_CODE', message: 'Invalid authentication code' } });

    const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role, emailVerified: user.emailVerified });
    const refreshToken = generateRefreshToken({ id: user.id, email: user.email, role: user.role, emailVerified: user.emailVerified });
    await prisma.refreshToken.create({ data: { userId: user.id, token: refreshToken, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } });
    const { passwordHash, twoFactorSecret, ...safeUser } = user as any;
    return res.json({ success: true, data: { user: safeUser, tokens: { accessToken, refreshToken } } });
  } catch (err) { return next(err); }
});

// Current 2FA status for the settings UI
router.get('/2fa/status', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { twoFactorEnabled: true } });
    return res.json({ success: true, data: { enabled: !!user?.twoFactorEnabled } });
  } catch (err) {
    return next(err);
  }
});

export default router;
