import { Router, Request, Response, NextFunction } from 'express';
import resumeController from '../controllers/resume.controller';
import { verifyToken } from '../middleware/auth';
import { resumeUpload } from '../middleware/upload';

const router = Router();

// All protected
router.get('/', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  resumeController.listResumes(req, res, next)
);

// Accepts JSON (build a resume) OR multipart/form-data with `file` (import a resume).
router.post('/', verifyToken, resumeUpload.single('file'), (req: Request, res: Response, next: NextFunction) =>
  resumeController.createResume(req, res, next)
);

router.get('/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  resumeController.getResume(req, res, next)
);

router.put('/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  resumeController.updateResume(req, res, next)
);

router.delete('/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  resumeController.deleteResume(req, res, next)
);

router.post('/:id/default', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  resumeController.setDefaultResume(req, res, next)
);

router.get('/:id/pdf', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  resumeController.generatePdfUrl(req, res, next)
);

export default router;
