import { Request, Response, NextFunction } from 'express';
import { interviewService } from '../services/interview.service';

export class InterviewController {
  async scheduleInterview(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      const interview = await interviewService.scheduleInterview(req.user!.id, data);
      res.status(201).json({ success: true, data: interview });
    } catch (error) {
      next(error);
    }
  }

  async listInterviews(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 20, ...filters } = req.query;
      const { interviews, total } = await interviewService.listInterviews(req.user!.id, req.user!.role, filters, Number(page), Number(limit));
      res.json({ success: true, data: interviews, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async getInterview(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const interview = await interviewService.getInterview(id, req.user!.id);
      res.json({ success: true, data: interview });
    } catch (error) {
      next(error);
    }
  }

  async updateInterview(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = req.body;
      const interview = await interviewService.updateInterview(id, req.user!.id, data);
      res.json({ success: true, data: interview });
    } catch (error) {
      next(error);
    }
  }

  async cancelInterview(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const interview = await interviewService.cancelInterview(id, req.user!.id, reason);
      res.json({ success: true, data: interview });
    } catch (error) {
      next(error);
    }
  }

  async updateInterviewStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const interview = await interviewService.updateInterviewStatus(id, status, req.user!.id);
      res.json({ success: true, data: interview });
    } catch (error) {
      next(error);
    }
  }

  async addPanelist(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const panelistId = req.body.panelistId || req.body.userId;
      const panelist = await interviewService.addPanelist(id, req.user!.id, panelistId);
      res.status(201).json({ success: true, data: panelist });
    } catch (error) {
      next(error);
    }
  }

  async removePanelist(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params; const panelistId = req.params.userId || req.params.panelistId;
      await interviewService.removePanelist(id, req.user!.id, panelistId);
      res.json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  async submitFeedback(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = req.body;
      const feedback = await interviewService.submitFeedback(id, req.user!.id, data);
      res.status(201).json({ success: true, data: feedback });
    } catch (error) {
      next(error);
    }
  }

  async getInterviewFeedback(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const feedback = await interviewService.getInterviewFeedback(id, req.user!.id);
      res.json({ success: true, data: feedback });
    } catch (error) {
      next(error);
    }
  }
}

export const interviewController = new InterviewController();

// Named exports for route compatibility
export const listInterviews = interviewController.listInterviews.bind(interviewController);
export const scheduleInterview = interviewController.scheduleInterview.bind(interviewController);
export const getInterview = interviewController.getInterview.bind(interviewController);
export const updateInterview = interviewController.updateInterview.bind(interviewController);
export const cancelInterview = interviewController.cancelInterview.bind(interviewController);
export const updateInterviewStatus = interviewController.updateInterviewStatus.bind(interviewController);
export const addPanelist = interviewController.addPanelist.bind(interviewController);
export const removePanelist = interviewController.removePanelist.bind(interviewController);
export const submitFeedback = interviewController.submitFeedback.bind(interviewController);
export const getFeedback = interviewController.getInterviewFeedback.bind(interviewController);
