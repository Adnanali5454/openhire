import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import passport from 'passport';
import env from './config/env';
import './config/oauth'; // registers passport strategies
import { generalLimiter } from './middleware/rateLimiter';
import { hideSecrets } from './utils/hide-secrets';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Import route handlers
import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import resumeRoutes from './routes/resume.routes';
import jobRoutes from './routes/job.routes';
import applicationRoutes from './routes/application.routes';
import companyRoutes from './routes/company.routes';
import interviewRoutes from './routes/interview.routes';
import offerRoutes from './routes/offer.routes';
import messageRoutes from './routes/message.routes';
import notificationRoutes from './routes/notification.routes';
import subscriptionRoutes from './routes/subscription.routes';
import analyticsRoutes from './routes/analytics.routes';
import counselingRoutes from './routes/counseling.routes';
import searchRoutes from './routes/search.routes';
import uploadRoutes from './routes/upload.routes';
import filesRoutes from './routes/files.routes';
import contentRoutes from './routes/content.routes';
import adminRoutes from './routes/admin.routes';
import aiRoutes from './routes/ai.routes';
import calendarRoutes from './routes/calendar.routes';
import linkedinRoutes from './routes/linkedin.routes';
import savedSearchRoutes from './routes/savedSearch.routes';
import { startJobAlertCron } from './jobs/jobAlerts';
import { escapeHtml } from './utils/escape-html';

const app = express();

// Applies to every res.json() call
app.set('json replacer', hideSecrets);

// Security middleware
app.use(helmet());

// CORS
const corsOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim());
if (corsOrigins.includes('*') && env.NODE_ENV === 'production') {
  console.warn(
    '[SECURITY WARNING] CORS_ORIGIN is set to wildcard (*) in production. ' +
    'This allows any origin to make credentialed requests. ' +
    'Set CORS_ORIGIN to your specific frontend domain (e.g. https://example.com) before going live.'
  );
}
app.use(
  cors({
    // If '*' is in the list, reflect the request origin (required for credentials)
    origin: corsOrigins.includes('*') ? true : corsOrigins,
    credentials: true,
  })
);

// Body parsing — the Stripe webhook needs its raw body for signature
// verification, so JSON/urlencoded parsing is skipped for that path.
const STRIPE_WEBHOOK_PATH = '/api/v1/subscription/webhook';
const jsonParser = express.json({ limit: '10mb' });
const urlencodedParser = express.urlencoded({ limit: '10mb', extended: true });
app.use((req, res, next) => {
  if (req.originalUrl.startsWith(STRIPE_WEBHOOK_PATH)) return next();
  return jsonParser(req, res, next);
});
app.use((req, res, next) => {
  if (req.originalUrl.startsWith(STRIPE_WEBHOOK_PATH)) return next();
  return urlencodedParser(req, res, next);
});
app.use(cookieParser());

// Passport (OAuth strategies — session-less, JWT used instead)
app.use(passport.initialize());

// Compression
app.use(compression());

// Logging
app.use(morgan('combined'));

// Rate limiting
app.use('/api/', (req, res, next) => {
  try {
    generalLimiter(req, res, next);
  } catch (err) {
    console.warn('[RateLimit] Limiter error, bypassing:', err);
    next();
  }
});

// Uploaded files (profile pictures are public, resumes and documents are not)
app.use('/uploads', filesRoutes);
app.use('/api/v1/files', filesRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// OAuth provider availability — used by frontend to show/hide social buttons
app.get('/api/v1/auth/providers', (req, res) => {
  res.json({
    success: true,
    data: {
      google: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && !env.GOOGLE_CLIENT_ID.includes('your-') && !env.GOOGLE_CLIENT_ID.includes('placeholder')),
      linkedin: !!(env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET && !env.LINKEDIN_CLIENT_ID.includes('your-') && !env.LINKEDIN_CLIENT_ID.includes('placeholder')),
      email: true,
    },
  });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/resume', resumeRoutes);
app.use('/api/v1/jobs/searches', savedSearchRoutes);
app.use('/api/v1/jobs', jobRoutes);
app.use('/api/v1/applications', applicationRoutes);
app.use('/api/v1/companies', companyRoutes);
app.use('/api/v1/interviews', interviewRoutes);
app.use('/api/v1/offers', offerRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/subscription', subscriptionRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/counseling', counselingRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/calendar', calendarRoutes);
app.use('/api/v1/linkedin', linkedinRoutes);

// Contact form — emails the submission to the support inbox (best-effort)
app.post('/api/v1/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Name, email, and message are required' } });
  }
  try {
    const transporter = (await import('./config/email')).default;
    const to = env.CONTACT_EMAIL || env.MAIL_FROM_EMAIL;
    await transporter.sendMail({
      to,
      replyTo: email,
      subject: `[Contact] ${subject || 'New message from ' + name}`,
      html: `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><p><strong>Subject:</strong> ${escapeHtml(subject || '(none)')}</p><p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>`,
    });
  } catch (err) {
    console.warn('[Contact Form] email send failed:', err);
    // Still acknowledge — don't leak infra errors to the visitor
  }
  res.json({ success: true, data: { message: 'Thank you for your message. We will get back to you soon.' } });
});

// Newsletter subscription — persists to NewsletterSubscriber (idempotent by email)
app.post('/api/v1/newsletter/subscribe', async (req: any, res: any) => {
  const email = (req.body?.email || '').trim().toLowerCase();
  const source = req.body?.source;
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'A valid email is required' } });
  }
  try {
    const prisma = (await import('./config/database')).default;
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: {},
      create: { email, source: source ? String(source) : null },
    });
    return res.json({ success: true, data: { message: 'Subscribed successfully' } });
  } catch (err) {
    console.warn('[Newsletter] subscribe failed:', err);
    return res.status(500).json({ success: false, error: { code: 'SUBSCRIBE_FAILED', message: 'Could not subscribe. Please try again.' } });
  }
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Background: daily job-alert email delivery (idempotent)
startJobAlertCron();

export default app;
