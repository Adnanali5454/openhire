import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { UnauthorizedError } from '../utils/errors';

export function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split('Bearer ')[1];

    if (!token) {
      throw new UnauthorizedError('Missing authentication token');
    }

    const payload = verifyAccessToken(token);
    if (!payload) {
      throw new UnauthorizedError('Invalid or expired token');
    }

    req.user = {
      id: payload.id,
      email: payload.email,
      role: payload.role as any,
      emailVerified: payload.emailVerified as any,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split('Bearer ')[1];

    if (token) {
      const payload = verifyAccessToken(token);
      if (payload) {
        req.user = {
          id: payload.id,
          email: payload.email,
          role: payload.role as any,
          emailVerified: payload.emailVerified as any,
        };
      }
    }

    next();
  } catch {
    // For optional auth, continue without user context if token is invalid
    next();
  }
}

export { authenticate as verifyToken };
