import path from 'path';
import { Router, Request, Response, NextFunction } from 'express';
import env from '../config/env';
import { authenticate } from '../middleware/auth';
import { NotFoundError } from '../utils/errors';
import { canReadFile, isSafeUploadPath, PUBLIC_UPLOAD_TYPES } from '../services/file-access.service';

const router = Router();

function send(req: Request, res: Response, next: NextFunction) {
  const { type, filename } = req.params;
  if (!PUBLIC_UPLOAD_TYPES.includes(type)) res.setHeader('Cache-Control', 'private, no-store');
  res.sendFile(path.join(type, filename), { root: path.resolve(env.UPLOAD_DIR), cacheControl: false }, (err) => {
    if (err && !res.headersSent) next(new NotFoundError('File not found'));
  });
}

// Profile pictures are public. Everything else needs a signed-in user who is allowed to read that file.
router.get('/:type/:filename', (req, res, next) => {
  const { type, filename } = req.params;
  if (!isSafeUploadPath(type, filename)) return next(new NotFoundError('File not found'));
  if (PUBLIC_UPLOAD_TYPES.includes(type)) return send(req, res, next);

  authenticate(req, res, async (err?: unknown) => {
    if (err) return next(err);
    try {
      // The same answer for "missing" and "not yours", so file names cannot be probed.
      if (!(await canReadFile(req.user!, type, filename))) throw new NotFoundError('File not found');
      send(req, res, next);
    } catch (e) {
      next(e);
    }
  });
});

export default router;
