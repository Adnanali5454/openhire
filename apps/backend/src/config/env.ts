import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().url(),

  // Server
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  API_BASE_URL: z.string().min(1),
  CLIENT_BASE_URL: z.string().min(1),

  // JWT
  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  // Redis (Upstash KV or self-hosted)
  REDIS_URL: z.string().min(1).default('redis://localhost:6379'),

  REDIS_TLS_INSECURE: z.enum(['true', 'false']).default('false'),

  // First admin, created on start when no admin exists yet
  ADMIN_EMAIL: z.preprocess((v) => v || undefined, z.string().email().optional()),
  ADMIN_PASSWORD: z.string().optional(),

  // Email (SMTP)
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_SECURE: z.enum(['true', 'false']).default('false'),
  MAIL_FROM_EMAIL: z.string().email().default('noreply@example.com'),
  MAIL_FROM_NAME: z.string().default('OpenHire'),
  CONTACT_EMAIL: z.string().email().optional(),

  // Stripe
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_PUBLISHABLE_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),

  // Google OAuth + Calendar + Gmail
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_OAUTH_CALLBACK: z.string().optional(),
  GOOGLE_CALENDAR_WEBHOOK_URL: z.string().optional(),

  // LinkedIn OAuth
  LINKEDIN_CLIENT_ID: z.string().optional(),
  LINKEDIN_CLIENT_SECRET: z.string().optional(),
  LINKEDIN_OAUTH_CALLBACK: z.string().optional(),

  // AI — Ollama (local, primary)
  OLLAMA_BASE_URL: z.string().min(1).default('http://localhost:11434'),
  OLLAMA_MODEL: z.string().default('llama3.1:8b'),
  OLLAMA_TIMEOUT: z.coerce.number().default(60000),

  // AI — Cloud fallback
  AI_PROVIDER: z.enum(['ollama', 'anthropic', 'openai', 'auto']).default('auto'),
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default('claude-haiku-4-5-20251001'),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),

  // File Upload
  UPLOAD_DIR: z.string().default('./uploads'),
  MAX_FILE_SIZE: z.coerce.number().default(52428800),
  ALLOWED_FILE_TYPES: z.string().default('jpg,jpeg,png,webp,pdf,docx'),

  // Vercel Blob (optional — replaces local disk storage when set)
  BLOB_READ_WRITE_TOKEN: z.string().optional(),

  // CORS
  CORS_ORIGIN: z.string().default('*'),

  // OTP
  OTP_EXPIRY_MINUTES: z.coerce.number().default(15),

  // Features
  ENABLE_EMAIL_VERIFICATION: z.enum(['true', 'false']).default('false'),
  ENABLE_TWO_FACTOR: z.enum(['true', 'false']).default('false'),
  ENABLE_SOCIAL_LOGIN: z.enum(['true', 'false']).default('true'),
  ENABLE_LINKEDIN_IMPORT: z.enum(['true', 'false']).default('true'),
});

type Env = z.infer<typeof envSchema>;

let env: Env;

try {
  env = envSchema.parse(process.env);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error('Invalid environment variables:', error.issues);
    process.exit(1);
  }
  throw error;
}

export default env;
