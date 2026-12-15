import { Request, Response, NextFunction } from 'express';
import { counselingService } from '../services/counseling.service';

export class CounselingController {
  async listCounselors(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 20, ...filters } = req.query;
      const { counselors, total } = await counselingService.listCounselors(filters, Number(page), Number(limit));
      res.json({ success: true, data: counselors, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async getCounselor(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const counselor = await counselingService.getCounselor(id);
      res.json({ success: true, data: counselor });
    } catch (error) {
      next(error);
    }
  }

  // GET /counseling/profile — returns the logged-in counselor's own profile
  async getMyProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const profile = await counselingService.getCounselorProfile(userId);
      if (!profile) {
        // Create a default profile if none exists yet
        const created = await counselingService.updateCounselorProfile(userId, {});
        return res.json({ success: true, data: created });
      }
      res.json({ success: true, data: profile });
    } catch (error) {
      next(error);
    }
  }

  async updateCounselorProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      const profile = await counselingService.updateCounselorProfile(req.user!.id, data);
      res.json({ success: true, data: profile });
    } catch (error) {
      next(error);
    }
  }

  async getAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      // id from params (GET /counseling/:id/availability) or fall back to logged-in user
      const id = req.params.id || req.user?.id || '';
      const slots = await counselingService.getAvailability(id);
      res.json({ success: true, data: slots });
    } catch (error) {
      next(error);
    }
  }

  async setAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const { slots } = req.body;
      const created = await counselingService.setAvailability(req.user!.id, slots);
      res.json({ success: true, data: created });
    } catch (error) {
      next(error);
    }
  }

  async bookSession(req: Request, res: Response, next: NextFunction) {
    try {
      const counselorId = req.params.counselorId || req.body.counselorId;
      const data = req.body;
      const session = await counselingService.bookSession(req.user!.id, counselorId, data);
      res.status(201).json({ success: true, data: session });
    } catch (error) {
      next(error);
    }
  }

  async listSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 20, ...filters } = req.query;
      const { sessions, total } = await counselingService.listSessions(req.user!.id, req.user!.role, filters, Number(page), Number(limit));
      res.json({ success: true, data: sessions, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async getSession(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const session = await counselingService.getSession(id, req.user!.id);
      res.json({ success: true, data: session });
    } catch (error) {
      next(error);
    }
  }

  async updateSessionStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const session = await counselingService.updateSessionStatus(id, req.user!.id, status);
      res.json({ success: true, data: session });
    } catch (error) {
      next(error);
    }
  }

  async addSessionNotes(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { notes, recommendations } = req.body;
      const session = await counselingService.addSessionNotes(id, req.user!.id, notes, recommendations);
      res.json({ success: true, data: session });
    } catch (error) {
      next(error);
    }
  }

  async completeSession(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const session = await counselingService.completeSession(id, req.user!.id);
      res.json({ success: true, data: session });
    } catch (error) {
      next(error);
    }
  }

  async submitReview(req: Request, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.params;
      const data = req.body;
      const review = await counselingService.submitReview(sessionId, req.user!.id, data);
      res.status(201).json({ success: true, data: review });
    } catch (error) {
      next(error);
    }
  }

  async getCounselorEarnings(req: Request, res: Response, next: NextFunction) {
    try {
      const earnings = await counselingService.getCounselorEarnings(req.user!.id);
      res.json({ success: true, data: earnings });
    } catch (error) {
      next(error);
    }
  }
}

export const counselingController = new CounselingController();

// Named exports for route compatibility
export const listCounselors = counselingController.listCounselors.bind(counselingController);
export const getCounselorProfile = counselingController.getMyProfile.bind(counselingController);
export const updateCounselorProfile = counselingController.updateCounselorProfile.bind(counselingController);
export const setAvailability = counselingController.setAvailability.bind(counselingController);
export const getAvailability = counselingController.getAvailability.bind(counselingController);
export const bookSession = counselingController.bookSession.bind(counselingController);
export const listSessions = counselingController.listSessions.bind(counselingController);
export const getSession = counselingController.getSession.bind(counselingController);
export const updateSessionStatus = counselingController.updateSessionStatus.bind(counselingController);
export const addSessionNotes = counselingController.addSessionNotes.bind(counselingController);
export const submitReview = counselingController.submitReview.bind(counselingController);
export const getEarnings = counselingController.getCounselorEarnings.bind(counselingController);
export const getCounselor = counselingController.getCounselor.bind(counselingController);
export const completeSession = counselingController.completeSession.bind(counselingController);
