import { Router, Request, Response, NextFunction } from 'express';
import { verifyToken } from '../middleware/auth';
import calendarService from '../services/calendar.service';
import env from '../config/env';
import prisma from '../config/database';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';

const router = Router();

// Get auth URL to connect Google Calendar
router.get('/connect', verifyToken, (req: Request, res: Response) => {
  const url = calendarService.getCalendarAuthUrl();
  if (!url) {
    return res.status(503).json({ success: false, message: 'Google Calendar not configured' });
  }
  return res.json({ success: true, data: { url } });
});

// OAuth callback after user grants calendar access
router.get('/callback', verifyToken, async (req: Request, res: Response) => {
  const { code } = req.query as { code?: string };
  const userId = (req as any).user?.id;

  if (!code || !userId) {
    return res.redirect(`${env.CLIENT_BASE_URL}/dashboard/settings?calendar=error`);
  }

  const success = await calendarService.exchangeCalendarCode(userId, code);
  return res.redirect(
    `${env.CLIENT_BASE_URL}/dashboard/settings?calendar=${success ? 'connected' : 'error'}`
  );
});

// List upcoming calendar events
router.get('/events', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    const maxResults = parseInt((req.query.maxResults as string) || '10');
    const events = await calendarService.listUpcomingEvents(userId, maxResults);
    return res.json({ success: true, data: { events } });
  } catch (error) {
    return next(error);
  }
});

// Create a calendar event
router.post('/events', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    const event = await calendarService.createEvent(userId, req.body);
    if (!event) {
      return res.status(400).json({ success: false, message: 'Failed to create event. Connect Google Calendar first.' });
    }
    return res.json({ success: true, data: event });
  } catch (error) {
    return next(error);
  }
});

// Delete a calendar event
router.delete('/events/:eventId', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    const success = await calendarService.deleteEvent(userId, req.params.eventId);
    return res.json({ success, message: success ? 'Event deleted' : 'Failed to delete event' });
  } catch (error) {
    return next(error);
  }
});

export default router;
