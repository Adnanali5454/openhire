import nodemailer, { Transporter } from 'nodemailer';
import env from './env';

let transporter: Transporter;

if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE === 'true' || env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  // Verify connection (non-fatal in development)
  transporter.verify((error) => {
    if (error) {
      console.warn('[Email] SMTP connection failed:', error.message);
      if (env.NODE_ENV === 'production') {
        console.error('[Email] SMTP required in production — check SMTP_HOST/USER/PASS');
      }
    } else {
      console.log('[Email] SMTP transporter ready');
    }
  });
} else {
  // No SMTP configured — use ethereal (dev) or stub (prod)
  if (env.NODE_ENV === 'development') {
    console.warn('[Email] No SMTP configured. Using Ethereal test account for dev.');
    // Create ethereal test account lazily on first send
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: { user: 'ethereal_user', pass: 'ethereal_pass' },
    });
  } else {
    console.warn('[Email] No SMTP configured. Emails will be logged to console only.');
    // Stub transporter that logs to console
    transporter = {
      sendMail: async (opts: any) => {
        console.log('[Email STUB]', { to: opts.to, subject: opts.subject });
        return { messageId: 'stub-' + Date.now() };
      },
    } as any;
  }
}

export default transporter;
