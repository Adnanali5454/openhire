import { Request, Response, NextFunction } from 'express';
import { jobService } from '../services/job.service';

export class JobController {
  async createJob(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      const job = await jobService.createJob(req.user!.id, data);
      res.status(201).json({ success: true, data: job });
    } catch (error) {
      next(error);
    }
  }

  async updateJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = req.body;
      const job = await jobService.updateJob(id, req.user!.id, data);
      res.json({ success: true, data: job });
    } catch (error) {
      next(error);
    }
  }

  async deleteJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await jobService.deleteJob(id, req.user!.id);
      res.json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  async publishJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const job = await jobService.publishJob(id, req.user!.id);
      res.json({ success: true, data: job });
    } catch (error) {
      next(error);
    }
  }

  async pauseJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const job = await jobService.pauseJob(id, req.user!.id);
      res.json({ success: true, data: job });
    } catch (error) {
      next(error);
    }
  }

  async closeJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const job = await jobService.closeJob(id, req.user!.id);
      res.json({ success: true, data: job });
    } catch (error) {
      next(error);
    }
  }

  async duplicateJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const job = await jobService.duplicateJob(id, req.user!.id);
      res.status(201).json({ success: true, data: job });
    } catch (error) {
      next(error);
    }
  }

  async getJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { slugOrId } = req.params;
      const job = await jobService.getJob(slugOrId);
      res.json({ success: true, data: job });
    } catch (error) {
      next(error);
    }
  }

  async listJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 20, ...filters } = req.query;
      const { jobs, total } = await jobService.listJobs(filters, Number(page), Number(limit));
      res.json({ success: true, data: jobs, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async searchJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, page = 1, limit = 20, ...filters } = req.query;
      const { jobs, total } = await jobService.searchJobs(String(q), filters, Number(page), Number(limit));
      res.json({ success: true, data: jobs, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async getSimilarJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const { slugOrId } = req.params;
      const { limit = 5 } = req.query;
      const jobs = await jobService.getSimilarJobs(slugOrId, Number(limit));
      res.json({ success: true, data: jobs });
    } catch (error) {
      next(error);
    }
  }

  async getJobApplicants(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20, ...filters } = req.query;
      const { applications, total } = await jobService.getJobApplicants(id, req.user!.id, filters, Number(page), Number(limit));
      res.json({ success: true, data: applications, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async getJobAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const analytics = await jobService.getJobAnalytics(id, req.user!.id);
      res.json({ success: true, data: analytics });
    } catch (error) {
      next(error);
    }
  }

  async saveJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await jobService.saveJob(req.user!.id, id);
      res.status(201).json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  async unsaveJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await jobService.unsaveJob(req.user!.id, id);
      res.json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  async getSavedJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const { jobs, total } = await jobService.getSavedJobs(req.user!.id, Number(page), Number(limit));
      res.json({ success: true, data: jobs, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }
}

export const jobController = new JobController();

// Named exports for route compatibility (import * as JobController)
export const createJob = jobController.createJob.bind(jobController);
export const updateJob = jobController.updateJob.bind(jobController);
export const deleteJob = jobController.deleteJob.bind(jobController);
export const publishJob = jobController.publishJob.bind(jobController);
export const pauseJob = jobController.pauseJob.bind(jobController);
export const closeJob = jobController.closeJob.bind(jobController);
export const duplicateJob = jobController.duplicateJob.bind(jobController);
export const getJob = jobController.getJob.bind(jobController);
export const listJobs = jobController.listJobs.bind(jobController);
export const searchJobs = jobController.searchJobs.bind(jobController);
export const getSimilarJobs = jobController.getSimilarJobs.bind(jobController);
export const getApplicants = jobController.getJobApplicants.bind(jobController);
export const getJobAnalytics = jobController.getJobAnalytics.bind(jobController);
export const saveJob = jobController.saveJob.bind(jobController);
export const unsaveJob = jobController.unsaveJob.bind(jobController);
export const getSavedJobs = jobController.getSavedJobs.bind(jobController);
