import { Request, Response, NextFunction } from 'express';
import authService from '../services/auth.service';
import { AppError } from '../utils/errors';
import prisma from '../config/database';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password, firstName, lastName, role } = req.body;
    const result = await authService.register({
      email,
      password,
      firstName,
      lastName,
      role
    });
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (userId) {
      await authService.logout(userId, req.body.refreshToken || '');
    }
    res.json({ success: true, data: { message: 'Logged out successfully' } });
  } catch (error) {
    next(error);
  }
}

export async function refreshTokens(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refreshTokens(refreshToken);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const { code, email } = req.body;
    // Support both authenticated (userId from token) and unauthenticated (email in body) flows
    let userId = req.user?.id;
    if (!userId && email) {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) throw new AppError('USER_NOT_FOUND', 404, 'User not found');
      userId = user.id;
    }
    if (!userId) throw new AppError('BAD_REQUEST', 400, 'Email or authentication required');
    await authService.verifyEmail(userId, code);
    res.json({ success: true, data: { message: 'Email verified successfully' } });
  } catch (error) {
    next(error);
  }
}

export async function resendVerificationEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;
    await authService.resendVerificationEmail(email);
    res.json({ success: true, data: { message: 'Verification email sent' } });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;
    await authService.forgotPassword(email);
    res.json({ success: true, data: { message: 'Password reset email sent' } });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { token, newPassword, code, password } = req.body;
    const otpCode = token || code;
    const newPass = newPassword || password;
    if (!otpCode || !newPass) throw new AppError('BAD_REQUEST', 400, 'Token and new password are required');
    await authService.resetPasswordByToken(otpCode, newPass);
    res.json({ success: true, data: { message: 'Password reset successfully' } });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) throw new AppError('UNAUTHORIZED', 401, 'Unauthorized');

    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(userId, currentPassword, newPassword);
    res.json({ success: true, data: { message: 'Password changed successfully' } });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) throw new AppError('UNAUTHORIZED', 401, 'Unauthorized');

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        emailVerified: true,
        createdAt: true,
        lastLoginAt: true,
        profile: true,
        subscription: {
          include: { plan: true },
        },
      },
    });

    if (!user) throw new AppError('USER_NOT_FOUND', 404, 'User not found');
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function googleOAuthCallback(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(400).json({
      success: false,
      error: { code: 'OAUTH_NOT_CONFIGURED', message: 'Google OAuth is not configured for this instance.' },
    });
  } catch (error) {
    next(error);
  }
}

const authController = {
  register,
  login,
  logout,
  refreshTokens,
  verifyEmail,
  resendVerificationEmail,
  forgotPassword,
  resetPassword,
  changePassword,
  getMe,
  googleOAuthCallback,
};

export default authController;
