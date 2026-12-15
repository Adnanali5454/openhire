import { PrismaClient } from '@prisma/client';
import env from './env';

declare global {
  var prisma: PrismaClient | undefined;
}

let prisma: PrismaClient;

if (env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  if (!global.prisma) {
    global.prisma = new PrismaClient({
      log:
        env.NODE_ENV === 'development'
          ? ['query', 'info', 'warn', 'error']
          : ['error'],
    });
  }
  prisma = global.prisma;
}

prisma.$connect().catch((error: unknown) => {
  console.error('Failed to connect to database:', error);
  process.exit(1);
});

export default prisma;
