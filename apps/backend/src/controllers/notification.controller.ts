import { Request, Response, NextFunction } from 'express';
import { notificationService } from '../services/notification.service';

export const getNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const result = await notificationService.listNotifications(req.user!.id, Number(page), Number(limit));
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

// Route alias
export const listNotifications = getNotifications;

export const markAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await notificationService.markRead(req.params.id, req.user!.id);
    res.json({ success: true });
  } catch (err) { next(err); }
};

// Route alias
export const markRead = markAsRead;

export const markAllAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await notificationService.markAllRead(req.user!.id);
    res.json({ success: true });
  } catch (err) { next(err); }
};

// Route alias
export const markAllRead = markAllAsRead;

export const getUnreadCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const count = await notificationService.getUnreadCount(req.user!.id);
    res.json({ success: true, data: { count } });
  } catch (err) { next(err); }
};

export const updatePreferences = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prefs = await notificationService.updatePreferences(req.user!.id, req.body);
    res.json({ success: true, data: prefs });
  } catch (err) { next(err); }
};

export const getPreferences = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prefs = await notificationService.getPreferences(req.user!.id);
    res.json({ success: true, data: prefs });
  } catch (err) { next(err); }
};
