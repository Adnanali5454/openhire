import { Request, Response, NextFunction } from 'express';
import { analyticsService } from '../services/analytics.service';

export const getProfileViews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getProfileViews(req.user!.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

export const getJobViews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getJobViews(req.params.jobId, req.user!.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

export const getApplicationStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getApplicationStats(req.user!.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

export const getRecruiterStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getRecruiterStats(req.user!.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

export const trackEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await analyticsService.trackEvent(req.body.event, req.body.entityId, req.user?.id);
    res.json({ success: true });
  } catch (err) { next(err); }
};

// Route aliases
export const getJobSeekerAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getJobSeekerDashboard(req.user!.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

export const getRecruiterAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getRecruiterDashboard(req.user!.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

export const getCompanyAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getCompanyDashboard(req.params.id, req.user!.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

export const getCounselorAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await analyticsService.getCounselorDashboard(req.user!.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};
