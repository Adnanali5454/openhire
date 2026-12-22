import app from './app';
import { Server as SocketIOServer } from 'socket.io';
import http from 'http';
import env from './config/env';
import prisma from './config/database';
import redis from './config/redis';
import { verifyAccessToken } from './utils/jwt';
import { initializeCronJobs } from './jobs/cron';
import { setIo } from './sockets/socket-instance';
import { registerConversationHandlers } from './sockets/conversation-handlers';
import { ensureAdmin } from './utils/ensure-admin';
import { seedPlans } from './utils/seed-plans';

const server = http.createServer(app);

// Socket.io setup
const io = new SocketIOServer(server, {
  cors: {
    origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  },
});

// Register io instance so services can emit real-time events
setIo(io);

// Store io instance globally for access in services
global.io = io;

// Socket.io middleware for authentication
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication required'));
  }
  try {
    const payload = verifyAccessToken(token);
    if (!payload) return next(new Error('Invalid token'));
    (socket as any).userId = payload.id;
    (socket as any).userRole = payload.role;
    next();
  } catch {
    next(new Error('Invalid or expired token'));
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  const userId = (socket as any).userId;
  console.log('User connected:', socket.id, 'userId:', userId);
  if (userId) {
    socket.join(`user:${userId}`);
  }

  registerConversationHandlers(io, socket, userId);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Declare global for io
declare global {
  var io: SocketIOServer;
}

// Start server
const PORT = env.PORT;

const startServer = async () => {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    console.log('✓ Database connected');

    // Test Redis connection (non-fatal)
    try {
      await redis.ping();
      console.log('✓ Redis connected');
    } catch {
      console.warn('⚠ Redis unavailable — rate limiting and caching disabled');
    }

    server.listen(PORT, async () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📝 Environment: ${env.NODE_ENV}`);

      // Start background cron jobs
      try {
        initializeCronJobs();
        console.log('✓ Cron jobs started');
      } catch (e) {
        console.warn('[Startup] Cron jobs failed to start:', e);
      }

      // First start: create the subscription plans and, when configured, the first admin.
      // Demo accounts are never created here (that is `npm run db:seed`).
      try {
        if ((await prisma.subscriptionPlan.count()) === 0) await seedPlans();
        await ensureAdmin();
      } catch (e) {
        console.warn('[Startup] First-run setup failed:', e);
      }
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await prisma.$disconnect();
  await redis.quit();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down gracefully...');
  await prisma.$disconnect();
  await redis.quit();
  process.exit(0);
});

startServer();
