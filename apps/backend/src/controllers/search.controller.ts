import { Request, Response, NextFunction } from 'express';
import { searchService } from '../services/search.service';

export class SearchController {
  async searchJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, page = 1, limit = 20, ...filters } = req.query;
      const { jobs, total } = await searchService.searchJobs(String(q), filters, req.user?.id, Number(page), Number(limit));
      res.json({ success: true, data: jobs, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async searchCandidates(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, page = 1, limit = 20, ...filters } = req.query;
      const { candidates, total } = await searchService.searchCandidates(String(q), filters, req.user!.id, Number(page), Number(limit));
      res.json({ success: true, data: candidates, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async searchCompanies(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, page = 1, limit = 20 } = req.query;
      const { companies, total } = await searchService.searchCompanies(String(q), Number(page), Number(limit));
      res.json({ success: true, data: companies, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async getAutocomplete(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, type } = req.query;
      const results = await searchService.getAutocomplete(String(q), String(type));
      res.json({ success: true, data: results });
    } catch (error) {
      next(error);
    }
  }
}

export const searchController = new SearchController();

// Named exports for route compatibility
export const searchJobs = searchController.searchJobs.bind(searchController);
export const searchCandidates = searchController.searchCandidates.bind(searchController);
export const searchCompanies = searchController.searchCompanies.bind(searchController);
export const getAutocomplete = searchController.getAutocomplete.bind(searchController);
