import { Request, Response, NextFunction } from 'express';
import { resumeService } from '../services/resume.service';

export class ResumeController {
  async listResumes(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const { resumes, total } = await resumeService.listResumes(req.user!.id, Number(page), Number(limit));
      res.json({ success: true, data: resumes, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async getResume(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const resume = await resumeService.getResume(id, req.user!.id);
      res.json({ success: true, data: resume });
    } catch (error) {
      next(error);
    }
  }

  async createResume(req: Request, res: Response, next: NextFunction) {
    try {
      const file = (req as any).file;
      // `pdfUrl` is only ever set by an upload below, never by the request body.
      let data = { ...(req.body || {}), pdfUrl: undefined };

      // Resume import: extract text from the uploaded file into structured content
      if (file) {
        const fs = require('fs');
        const path = require('path');
        const ext = path.extname(file.originalname).toLowerCase();
        let rawText = '';
        try {
          if (ext === '.pdf') {
            const pdfParse = require('pdf-parse');
            const parsed = await pdfParse(fs.readFileSync(file.path));
            rawText = parsed.text || '';
          } else if (ext === '.txt') {
            rawText = fs.readFileSync(file.path, 'utf8');
          }
          // .docx files are stored & linked but not text-extracted here
        } catch {
          // Parsing failed — keep the file linked with empty extracted text
        }
        const fileUrl = `/uploads/resume/${path.basename(file.path)}`;
        data = {
          name: data.name || data.title || file.originalname.replace(/\.[^.]+$/, ''),
          template: data.template || 'modern',
          content: { rawText, importedFrom: file.originalname, fileUrl },
          pdfUrl: fileUrl,
        };
      }

      const resume = await resumeService.createResume(req.user!.id, data);
      res.status(201).json({ success: true, data: resume });
    } catch (error) {
      next(error);
    }
  }

  async updateResume(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = req.body;
      const resume = await resumeService.updateResume(id, req.user!.id, data);
      res.json({ success: true, data: resume });
    } catch (error) {
      next(error);
    }
  }

  async deleteResume(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await resumeService.deleteResume(id, req.user!.id);
      res.json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  async setDefaultResume(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const resume = await resumeService.setDefaultResume(id, req.user!.id);
      res.json({ success: true, data: resume });
    } catch (error) {
      next(error);
    }
  }

  async generatePdfUrl(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const pdfBuffer = await resumeService.generatePdf(id, req.user!.id);
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="resume-${id}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
      });
      res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  }
}

export const resumeController = new ResumeController();
export default resumeController;
