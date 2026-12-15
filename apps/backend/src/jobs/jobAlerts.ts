import cron from 'node-cron';
import prisma from '../config/database';
import transporter from '../config/email';
import env from '../config/env';

let scheduled = false;

// Daily job-alert delivery: email users new PUBLISHED jobs that match each of
// their enabled saved searches since the last time we notified them.
export function startJobAlertCron() {
  if (scheduled) return;
  scheduled = true;

  cron.schedule('30 8 * * *', async () => {
    try {
      const alerts = await prisma.savedSearch.findMany({
        where: { alertEnabled: true },
        include: { user: { select: { email: true } } },
      });

      for (const alert of alerts) {
        const since = alert.lastNotifiedAt ?? alert.createdAt;
        const where: any = { status: 'PUBLISHED', createdAt: { gt: since } };
        if (alert.query) {
          where.OR = [
            { title: { contains: alert.query, mode: 'insensitive' } },
            { description: { contains: alert.query, mode: 'insensitive' } },
          ];
        }

        const jobs = await prisma.job.findMany({
          where,
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { company: { select: { name: true } } },
        });

        if (jobs.length > 0 && alert.user?.email) {
          const items = jobs
            .map((j: any) => `<li>${j.title}${j.company?.name ? ' — ' + j.company.name : ''}</li>`)
            .join('');
          transporter
            .sendMail({
              to: alert.user.email,
              subject: `${jobs.length} new job${jobs.length === 1 ? '' : 's'} matching "${alert.name}"`,
              html: `<p>New roles matching your alert <strong>${alert.name}</strong>:</p><ul>${items}</ul><p><a href="${env.CLIENT_BASE_URL}/jobs">Browse all jobs →</a></p>`,
            })
            .catch(() => {});
        }

        await prisma.savedSearch.update({ where: { id: alert.id }, data: { lastNotifiedAt: new Date() } });
      }
    } catch (err) {
      console.warn('[JobAlerts] delivery run failed:', err);
    }
  });

  console.log('[Cron] Job-alert delivery scheduled (daily 08:30)');
}
