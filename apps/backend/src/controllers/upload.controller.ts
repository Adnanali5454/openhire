import { Request, Response, NextFunction } from 'express';
import { uploadService } from '../services/upload.service';
import { AppError } from '../utils/errors';

export async function uploadAvatar(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) throw new AppError('Unauthorized', 401);
    if (!req.file) throw new AppError('No file uploaded', 400);

    const url = await uploadService.saveFile(req.file, 'avatars');
    res.json({ success: true, data: { url } });
  } catch (error) {
    next(error);
  }
}

export async function uploadResumeFile(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) throw new AppError('Unauthorized', 401);
    if (!req.file) throw new AppError('No file uploaded', 400);

    const url = await uploadService.saveFile(req.file, 'resumes');
    res.json({ success: true, data: { url } });
  } catch (error) {
    next(error);
  }
}

export async function uploadDocument(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) throw new AppError('Unauthorized', 401);
    if (!req.file) throw new AppError('No file uploaded', 400);

    const url = await uploadService.saveFile(req.file, 'documents');
    res.json({ success: true, data: { url } });
  } catch (error) {
    next(error);
  }
}

export async function deleteFile(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) throw new AppError('Unauthorized', 401);

    const { type, filename } = req.params;
    await uploadService.deleteFile(filename, type);
    res.json({ success: true, data: { message: 'File deleted successfully' } });
  } catch (error) {
    next(error);
  }
}
