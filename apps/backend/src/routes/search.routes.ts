import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as SearchController from '../controllers/search.controller';

const router = Router();

// Sub-path routes
router.get('/jobs', optionalAuth, SearchController.searchJobs);
router.get('/candidates', authenticate, requireRole('RECRUITER'), SearchController.searchCandidates);
router.get('/companies', optionalAuth, SearchController.searchCompanies);
router.get('/autocomplete', optionalAuth, SearchController.getAutocomplete);

// Generic /search?q=...&type=jobs|candidates|companies route
// Frontend calls GET /search?q=developer&type=jobs
router.get('/', optionalAuth, async (req: any, res: any, next: any) => {
  try {
    const { q, type, page = 1, limit = 20, ...filters } = req.query;
    const { searchService } = await import('../services/search.service');
    const t = String(type || 'jobs').toLowerCase();
    if (t === 'candidates') {
      if (!req.user || req.user.role !== 'RECRUITER') {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Recruiter access required' } });
      }
      const { candidates, total } = await searchService.searchCandidates(String(q || ''), filters, req.user.id, Number(page), Number(limit));
      return res.json({ success: true, data: candidates, meta: { total, page: Number(page), limit: Number(limit) } });
    } else if (t === 'companies') {
      const { companies, total } = await searchService.searchCompanies(String(q || ''), Number(page), Number(limit));
      return res.json({ success: true, data: companies, meta: { total, page: Number(page), limit: Number(limit) } });
    } else {
      // default: jobs
      const { jobs, total } = await searchService.searchJobs(String(q || ''), filters, req.user?.id, Number(page), Number(limit));
      return res.json({ success: true, data: jobs, meta: { total, page: Number(page), limit: Number(limit) } });
    }
  } catch (err) { next(err); }
});

export default router;
