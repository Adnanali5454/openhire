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
      // Certificates are checked. Only a server with a self-signed certificate needs REDIS_TLS_INSECURE=true.
      rejectUnauthorized: env.REDIS_TLS_INSECURE !== 'true',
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
