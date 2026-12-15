import { Router, Request, Response, NextFunction } from 'express';
import { verifyToken } from '../middleware/auth';
import prisma from '../config/database';

// Mounted at /api/v1/jobs/searches (BEFORE the jobs router so it wins over /:slug).
// Lets job seekers persist searches and toggle email alerts on them.
const router = Router();

router.get('/', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const searches = await prisma.savedSearch.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ success: true, data: searches });
  } catch (err) {
    return next(err);
  }
});

router.post('/', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const { name, query, filters, alertEnabled } = req.body || {};
    const search = await prisma.savedSearch.create({
      data: {
        userId,
        name: (name && String(name).trim()) || (query ? String(query) : 'Saved search'),
        query: query ? String(query) : null,
        filters: filters && typeof filters === 'object' ? filters : {},
        alertEnabled: alertEnabled !== false,
      },
    });
    return res.status(201).json({ success: true, data: search });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', verifyToken, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const existing = await prisma.savedSearch.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== userId) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Saved search not found' } });
    }
    await prisma.savedSearch.delete({ where: { id: req.params.id } });
    return res.json({ success: true, data: null });
  } catch (err) {
    return next(err);
  }
});

export default router;
