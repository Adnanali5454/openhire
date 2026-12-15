import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import redis from '../config/redis';

// Only use Redis store if the connection is already established.
// At module load time Redis is never ready yet (lazyConnect), so limiters
// start with in-memory store and that is fine for a single-instance deploy.
const tryRedisStore = (prefix: string) => {
  if (redis.status !== 'ready') return undefined;
  return new RedisStore({
    sendCommand: (...args: string[]) => (redis as any).call(...args) as Promise<any>,
    prefix: `rl:${prefix}:`,
  });
};

const makeLimiter = (prefix: string, windowMs: number, max: number, message?: string) =>
  rateLimit({
    store: tryRedisStore(prefix),
    windowMs,
    max,
    message: message || 'Too many requests, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res, _next, options) => {
      res.status(429).json({
        success: false,
        error: { code: 'RATE_LIMITED', message: options.message as string },
      });
    },
  });

// Higher limits in development to avoid blocking local testing/usage
const isDev = process.env.NODE_ENV !== 'production';
const authMax = isDev ? 100 : 10;
const apiMax = isDev ? 1000 : 100;
const uploadMax = isDev ? 50 : 10;

export const authLimiter = makeLimiter('auth', 15 * 60 * 1000, authMax, 'Too many authentication attempts, please try again later');
export const apiLimiter = makeLimiter('api', 15 * 60 * 1000, apiMax);
export const uploadLimiter = makeLimiter('upload', 60 * 1000, uploadMax, 'Too many uploads, please try again later');
export const generalLimiter = apiLimiter;

export const createLimiter = (windowMs: number, max: number, prefix: string) =>
  makeLimiter(prefix, windowMs, max);
