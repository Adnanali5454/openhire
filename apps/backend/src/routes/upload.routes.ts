import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { avatarUpload, resumeUpload, documentUpload } from '../middleware/upload';
import * as UploadController from '../controllers/upload.controller';

const router = Router();

router.post('/avatar', authenticate, avatarUpload.single('file'), UploadController.uploadAvatar);
router.post('/resume-file', authenticate, resumeUpload.single('file'), UploadController.uploadResumeFile);
router.post('/document', authenticate, documentUpload.single('file'), UploadController.uploadDocument);
router.delete('/:type/:filename', authenticate, UploadController.deleteFile);

export default router;
