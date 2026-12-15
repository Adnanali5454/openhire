import { Router, Request, Response, NextFunction } from 'express';
import profileController from '../controllers/profile.controller';
import { verifyToken } from '../middleware/auth';

const router = Router();

// All protected
router.get('/', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.getMe(req, res, next)
);

router.get('/completion-score', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.getCompletionScore(req, res, next)
);

router.put('/', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.updateProfile(req, res, next)
);

// Work experiences
router.get('/work-experiences', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.getWorkExperiences(req, res, next)
);

router.post('/work-experiences', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.addWorkExperience(req, res, next)
);

router.put('/work-experiences/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.updateWorkExperience(req, res, next)
);

router.delete('/work-experiences/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.deleteWorkExperience(req, res, next)
);

// Education
router.get('/education', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.getEducation(req, res, next)
);

router.post('/education', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.addEducation(req, res, next)
);

router.put('/education/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.updateEducation(req, res, next)
);

router.delete('/education/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.deleteEducation(req, res, next)
);

// Skills
router.get('/skills', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.getSkills(req, res, next)
);

router.post('/skills', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.addSkill(req, res, next)
);

router.delete('/skills/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.deleteSkill(req, res, next)
);

// Certifications
router.get('/certifications', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.getCertifications(req, res, next)
);

router.post('/certifications', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.addCertification(req, res, next)
);

router.put('/certifications/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.updateCertification(req, res, next)
);

router.delete('/certifications/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.deleteCertification(req, res, next)
);

// Languages
router.get('/languages', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.getLanguages(req, res, next)
);

router.post('/languages', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.addLanguage(req, res, next)
);

router.delete('/languages/:id', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.deleteLanguage(req, res, next)
);

// Job preferences
router.get('/job-preferences', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.getJobPreferences(req, res, next)
);

router.put('/job-preferences', verifyToken, (req: Request, res: Response, next: NextFunction) =>
  profileController.updateJobPreferences(req, res, next)
);

export default router;
