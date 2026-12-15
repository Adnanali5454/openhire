import cron from 'node-cron';
import prisma from '../config/database';
import transporter from '../config/email';

export function initializeCronJobs() {
  // Every hour: expire jobs past deadline
  cron.schedule('0 * * * *', async () => {
    try {
      await prisma.job.updateMany({
        where: {
          deadline: { lt: new Date() },
          status: 'PUBLISHED'
        },
        data: { status: 'EXPIRED' }
      });
    } catch (error) {
      console.error('Job expiry cron error:', error);
    }
  });

  // Every day at 8am UTC: send interview reminders
  cron.schedule('0 8 * * *', async () => {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 1);

      const interviews = await prisma.interview.findMany({
        where: {
          scheduledAt: { gte: tomorrow, lt: dayAfter },
          status: { in: ['SCHEDULED', 'CONFIRMED'] }
        },
        include: {
          candidate: { include: { profile: true } },
          job: { include: { company: true } },
          panelists: { include: { user: { include: { profile: true } } } }
        }
      });

      for (const interview of interviews) {
        // Notify candidate
        await prisma.notification.create({
          data: {
            userId: interview.candidateId,
            type: 'INTERVIEW_REMINDER',
            title: 'Interview Reminder',
            message: `You have an interview for ${interview.job.title} at ${interview.job.company.name} tomorrow`,
            data: { interviewId: interview.id }
          }
        });

        // Notify panelists
        for (const panelist of interview.panelists) {
          await prisma.notification.create({
            data: {
              userId: panelist.userId,
              type: 'INTERVIEW_REMINDER',
              title: 'Interview Reminder',
              message: `You are scheduled to interview a candidate for ${interview.job.title} tomorrow`,
              data: { interviewId: interview.id }
            }
          });
        }
      }
    } catch (error) {
      console.error('Interview reminder cron error:', error);
    }
  });

  // Every day at midnight UTC: cleanup expired data
  cron.schedule('0 0 * * *', async () => {
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      await prisma.otpCode.deleteMany({
        where: { expiresAt: { lt: new Date() }, used: true }
      });

      await prisma.refreshToken.deleteMany({
        where: { expiresAt: { lt: new Date() } }
      });
    } catch (error) {
      console.error('Cleanup cron error:', error);
    }
  });

  console.log('✅ Cron jobs initialized');
}

export function stopCronJobs() {
  cron.getTasks().forEach(task => task.stop());
  console.log('⏹ Cron jobs stopped');
}
