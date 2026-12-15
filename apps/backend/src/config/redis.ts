import Redis from 'ioredis';
import env from './env';

const isTLS = env.REDIS_URL.startsWith('rediss://');

const redis = new Redis(env.REDIS_URL, {
  enableReadyCheck: false,
  enableOfflineQueue: false,
  lazyConnect: true,
  maxRetriesPerRequest: 0,
  retryStrategy: () => null,
  ...(isTLS && {
    tls: {
      rejectUnauthorized: false,
    },
  }),
});

redis.on('connect', () => {
  console.log('✓ Redis connected');
});

redis.on('error', (error) => {
  console.error('Redis error:', error.message);
});

redis.connect().catch((error) => {
  console.error('Failed to connect to Redis:', error.message);
});

export default redis;
