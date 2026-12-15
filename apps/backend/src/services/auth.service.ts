import crypto from 'crypto';
import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import {
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  AppError,
} from '../utils/errors';
import transporter from '../config/email';
import env from '../config/env';
import { OTPData, TokenPair } from '../types';
import { getEmailVerificationTemplate, getPasswordResetTemplate, getWelcomeTemplate } from '../utils/email-templates';
import { Role, UserStatus } from '@prisma/client';
import { v4 as uuid } from 'uuid';

export class AuthService {
  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: Role;
    phone?: string;
  }): Promise<{ user: any; tokens: TokenPair }> {
    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new ConflictError('Email already registered');
    }

    // Hash password
    const passwordHash = await hashPassword(data.password);

    // Generate OTP code
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const otpExpiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

    // Upsert free plan — creates it if database was never seeded
    const freePlan = await prisma.subscriptionPlan.upsert({
      where: { tier_role: { tier: 'FREE', role: data.role } },
      update: {},
      create: {
        tier: 'FREE',
        role: data.role,
        name: 'Free',
        price: 0,
        interval: 'month',
        features: {},
        limits: {},
      },
    });

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        role: data.role,
        status: env.ENABLE_EMAIL_VERIFICATION === 'true' ? 'PENDING_VERIFICATION' : 'ACTIVE',
        emailVerified: env.ENABLE_EMAIL_VERIFICATION === 'true' ? false : true,
        profile: {
          create: {
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
          },
        },
        otpCodes: {
          create: {
            code: otpCode,
            type: 'EMAIL_VERIFY',
            expiresAt: otpExpiresAt,
          },
        },
        subscription: {
          create: {
            planId: freePlan.id,
            status: 'ACTIVE',
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        },
      },
      include: { profile: true },
    });

    // Send verification email
    if (env.ENABLE_EMAIL_VERIFICATION === 'true') {
      await this.sendVerificationEmail(user.email, user.profile!.firstName, otpCode);
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role.toString(),
      emailVerified: user.emailVerified,
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
      email: user.email,
      role: user.role.toString(),
      emailVerified: user.emailVerified,
    });

    // Store refresh token
    const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: refreshTokenExpiry,
      },
    });

    // Send welcome email
    await this.sendWelcomeEmail(user.email, user.profile!.firstName);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        status: user.status,
      },
      tokens: { accessToken, refreshToken },
    };
  }

  async login(email: string, password: string): Promise<{ user: any; tokens: TokenPair }> {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check status
    if (user.status === 'SUSPENDED' || user.status === 'BANNED') {
      throw new UnauthorizedError(`Account is ${user.status.toLowerCase()}`);
    }

    if (user.status === 'PENDING_VERIFICATION') {
      throw new UnauthorizedError('Please verify your email address before logging in. Check your inbox for the verification code.');
    }

    // Check account lock BEFORE password verification
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedError('Account is temporarily locked. Please try again later.');
    }

    // OAuth-only accounts have no password
    if (!user.passwordHash) {
      throw new UnauthorizedError('This account uses social login. Please sign in with Google or LinkedIn.');
    }

    // Verify password
    const isValidPassword = await comparePassword(password, user.passwordHash);
    if (!isValidPassword) {
      // Increment login attempts
      await prisma.user.update({
        where: { id: user.id },
        data: { loginAttempts: user.loginAttempts + 1 },
      });

      // Lock account after 5 failed attempts
      if (user.loginAttempts >= 4) {
        const lockUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
        await prisma.user.update({
          where: { id: user.id },
          data: { lockedUntil: lockUntil },
        });
        throw new UnauthorizedError('Account locked. Please try again later.');
      }

      throw new UnauthorizedError('Invalid email or password');
    }

    // Reset login attempts
    await prisma.user.update({
      where: { id: user.id },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role.toString(),
      emailVerified: user.emailVerified,
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
      email: user.email,
      role: user.role.toString(),
      emailVerified: user.emailVerified,
    });

    // Store refresh token
    const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: refreshTokenExpiry,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        status: user.status,
      },
      tokens: { accessToken, refreshToken },
    };
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    await prisma.refreshToken.deleteMany({
      where: {
        userId,
        token: refreshToken,
      },
    });
  }

  async refreshTokens(refreshToken: string): Promise<TokenPair> {
    // Find refresh token
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!tokenRecord) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    // Check expiry
    if (tokenRecord.expiresAt < new Date()) {
      await prisma.refreshToken.delete({ where: { id: tokenRecord.id } });
      throw new UnauthorizedError('Refresh token expired');
    }

    const user = tokenRecord.user;

    // Generate new tokens
    const newAccessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role.toString(),
      emailVerified: user.emailVerified,
    });

    const newRefreshToken = generateRefreshToken({
      id: user.id,
      email: user.email,
      role: user.role.toString(),
      emailVerified: user.emailVerified,
    });

    // Delete old refresh token and create new one
    await prisma.refreshToken.delete({ where: { id: tokenRecord.id } });

    const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: newRefreshToken,
        expiresAt: refreshTokenExpiry,
      },
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async verifyEmail(userId: string, code: string): Promise<void> {
    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        userId,
        code,
        type: 'EMAIL_VERIFY',
        used: false,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!otpRecord) {
      throw new UnauthorizedError('Invalid or expired verification code');
    }

    // Mark OTP as used and activate user
    await Promise.all([
      prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { used: true },
      }),
      prisma.user.update({
        where: { id: userId },
        data: {
          emailVerified: true,
          status: 'ACTIVE',
        },
      }),
    ]);
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Don't reveal whether email exists
      return;
    }

    // Generate OTP code using a safe fallback in case crypto.randomInt is unavailable
    const otpCode = typeof crypto.randomInt === 'function'
      ? crypto.randomInt(100000, 999999).toString()
      : Math.floor(100000 + Math.random() * 900000).toString();
    const expiryMinutes = typeof env.OTP_EXPIRY_MINUTES === 'number' && !isNaN(env.OTP_EXPIRY_MINUTES)
      ? env.OTP_EXPIRY_MINUTES
      : 15;
    const otpExpiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    // Create OTP record — if this fails, log but don't crash
    try {
      await prisma.otpCode.create({
        data: {
          userId: user.id,
          code: otpCode,
          type: 'PASSWORD_RESET',
          expiresAt: otpExpiresAt,
        },
      });
    } catch (dbErr) {
      console.error('[forgotPassword] Failed to create OTP record:', dbErr);
      return; // Can't send reset code without a DB record
    }

    // Send password reset email — fire-and-forget, never block the response
    prisma.userProfile.findUnique({ where: { userId: user.id } })
      .then((profile) => {
        this.sendPasswordResetEmail(
          user.email,
          profile?.firstName || 'User',
          otpCode
        ).catch((err) => console.error('[forgotPassword] Email send failed:', err));
      })
      .catch((err) => console.error('[forgotPassword] Profile lookup failed:', err));
  }

  async resetPassword(userId: string, code: string, newPassword: string): Promise<void> {
    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        userId,
        code,
        type: 'PASSWORD_RESET',
        used: false,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!otpRecord) {
      throw new UnauthorizedError('Invalid or expired reset code');
    }

    const passwordHash = await hashPassword(newPassword);

    // Update password and mark OTP as used
    await Promise.all([
      prisma.user.update({
        where: { id: userId },
        data: { passwordHash },
      }),
      prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { used: true },
      }),
    ]);
  }

  async resetPasswordByToken(token: string, newPassword: string): Promise<void> {
    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        code: token,
        type: 'PASSWORD_RESET',
        used: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!otpRecord) {
      throw new UnauthorizedError('Invalid or expired reset token');
    }

    const passwordHash = await hashPassword(newPassword);

    await Promise.all([
      prisma.user.update({
        where: { id: otpRecord.userId },
        data: { passwordHash },
      }),
      prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { used: true },
      }),
    ]);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (!user.passwordHash) {
      throw new UnauthorizedError('This account uses social login and has no password to change.');
    }

    const isValid = await comparePassword(currentPassword, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  async resendVerificationEmail(email: string): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (user.emailVerified) {
      throw new AppError('ALREADY_VERIFIED', 400, 'Email already verified');
    }

    // Generate new OTP code
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const otpExpiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

    // Delete old codes and create new one
    await prisma.otpCode.deleteMany({
      where: {
        userId: user.id,
        type: 'EMAIL_VERIFY',
      },
    });

    await prisma.otpCode.create({
      data: {
        userId: user.id,
        code: otpCode,
        type: 'EMAIL_VERIFY',
        expiresAt: otpExpiresAt,
      },
    });

    // Send email
    await this.sendVerificationEmail(user.email, user.profile!.firstName, otpCode);
  }

  private async sendVerificationEmail(
    email: string,
    firstName: string,
    code: string
  ): Promise<void> {
    const html = getEmailVerificationTemplate(firstName, code, env.CLIENT_BASE_URL);

    try {
      await transporter.sendMail({
        from: env.MAIL_FROM_EMAIL,
        to: email,
        subject: 'Verify your OpenHire email',
        html,
      });
    } catch (error) {
      console.error('Failed to send verification email:', error);
    }
  }

  private async sendPasswordResetEmail(
    email: string,
    firstName: string,
    code: string
  ): Promise<void> {
    const html = getPasswordResetTemplate(firstName, code, env.CLIENT_BASE_URL);

    try {
      await transporter.sendMail({
        from: env.MAIL_FROM_EMAIL,
        to: email,
        subject: 'Reset your OpenHire password',
        html,
      });
    } catch (error) {
      console.error('Failed to send password reset email:', error);
    }
  }

  private async sendWelcomeEmail(email: string, firstName: string): Promise<void> {
    const html = getWelcomeTemplate(firstName);

    try {
      await transporter.sendMail({
        from: env.MAIL_FROM_EMAIL,
        to: email,
        subject: 'Welcome to OpenHire',
        html,
      });
    } catch (error) {
      console.error('Failed to send welcome email:', error);
    }
  }
}

export default new AuthService();
