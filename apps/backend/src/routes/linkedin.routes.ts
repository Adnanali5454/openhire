import { Router, Request, Response, NextFunction } from 'express';
import { verifyToken } from '../middleware/auth';
import linkedinService from '../services/linkedin.service';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import prisma from '../config/database';
import env from '../config/env';

const router = Router();

// Get current LinkedIn connection status / profile data for this user
router.get('/profile', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { profile: { select: { linkedinUrl: true } } },
    });
    const isConnected = !!(user?.profile?.linkedinUrl);
    return res.json({ success: true, data: { isConnected, linkedinUrl: user?.profile?.linkedinUrl || null } });
  } catch (error) {
    return next(error);
  }
});

// Get LinkedIn auth URL (for importing profile data — user already logged in)
router.get('/connect', verifyToken, (req: Request, res: Response) => {
  const url = linkedinService.getAuthUrl(`import:${(req as any).user.id}`);
  if (!url) {
    return res.status(503).json({ success: false, message: 'LinkedIn OAuth not configured' });
  }
  return res.json({ success: true, data: { url } });
});

// Get LinkedIn auth URL for sign-in (no existing session) — redirects directly
router.get('/auth', (req: Request, res: Response) => {
  const url = linkedinService.getAuthUrl('signin');
  if (!url) {
    return res.redirect(`${env.CLIENT_BASE_URL}/sign-in?error=linkedin_not_configured`);
  }
  return res.redirect(url);
});

// OAuth callback — handles both sign-in and profile import
router.get('/callback', async (req: Request, res: Response, next: NextFunction) => {
  const { code, state } = req.query as { code?: string; state?: string };

  if (!code) {
    return res.redirect(`${env.CLIENT_BASE_URL}/sign-in?error=linkedin_failed`);
  }

  try {
    const accessToken = await linkedinService.exchangeCode(code);
    if (!accessToken) {
      return res.redirect(`${env.CLIENT_BASE_URL}/sign-in?error=linkedin_failed`);
    }

    // Profile import mode (user already signed in)
    if (state?.startsWith('import:')) {
      // State format is "import:{userId}:{randomHex}" — extract userId only
      const userId = state.split(':')[1];
      const result = await linkedinService.importToProfile(userId, accessToken);
      return res.redirect(
        `${env.CLIENT_BASE_URL}/dashboard/profile?linkedin=imported&items=${result.imported.length}`
      );
    }

    // Sign-in mode
    const liProfile = await linkedinService.fetchProfile(accessToken);
    if (!liProfile) {
      return res.redirect(`${env.CLIENT_BASE_URL}/sign-in?error=linkedin_failed`);
    }

    const user = await linkedinService.findOrCreateUser(liProfile, accessToken);
    if (!user) {
      return res.redirect(`${env.CLIENT_BASE_URL}/sign-in?error=no_email`);
    }

    const jwtAccess = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
    });
    const jwtRefresh = generateRefreshToken({
      id: user.id,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
    });

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: jwtRefresh,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // Store tokens in Redis under a one-time code (60s TTL) — never expose JWTs
    // in the URL. The frontend /auth/callback page POSTs the code to
    // /auth/oauth/exchange to retrieve them (same flow as Google OAuth).
    const { v4: uuidv4 } = require('uuid');
    const redis = require('../config/redis').default;
    const oauthCode = uuidv4();
    await redis.set(
      `oauth:code:${oauthCode}`,
      JSON.stringify({ accessToken: jwtAccess, refreshToken: jwtRefresh, role: user.role }),
      'EX',
      60
    );
    return res.redirect(`${env.CLIENT_BASE_URL}/auth/callback?code=${oauthCode}`);
  } catch (error) {
    return next(error);
  }
});

// Import LinkedIn profile data into existing account
router.post('/import', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const { accessToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({ success: false, message: 'accessToken required' });
    }

    const result = await linkedinService.importToProfile(userId, accessToken);
    return res.json({ success: true, data: result });
  } catch (error) {
    return next(error);
  }
});

export default router;
