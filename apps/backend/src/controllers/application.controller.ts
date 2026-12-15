import { Request, Response, NextFunction } from 'express';
import { applicationService } from '../services/application.service';

export const applyForJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const application = await applicationService.applyForJob(req.user!.id, req.params.jobId || req.body.jobId, req.body);
    res.status(201).json({ success: true, data: application });
  } catch (err) { next(err); }
};

// Route alias
export const applyToJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const application = await applicationService.applyForJob(req.user!.id, req.params.jobId || req.body.jobId, req.body);
    res.status(201).json({ success: true, data: application });
  } catch (err) { next(err); }
};

export const getMyApplications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const result = await applicationService.getUserApplications(req.user!.id, { status }, Number(page), Number(limit));
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const getApplicationById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const application = await applicationService.getApplicationById(req.params.id, req.user!.id);
    res.json({ success: true, data: application });
  } catch (err) { next(err); }
};

// Route alias
export const getApplication = getApplicationById;

export const updateApplicationStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const application = await applicationService.updateStatus(req.params.id, req.body.status, req.user!.id, req.body.note);
    res.json({ success: true, data: application });
  } catch (err) { next(err); }
};

// Route alias
export const updateStatus = updateApplicationStatus;

export const updateApplicationNotes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const application = await applicationService.updateNotes(req.params.id, req.user!.id, req.body.notes);
    res.json({ success: true, data: application });
  } catch (err) { next(err); }
};

// Route alias
export const updateNotes = updateApplicationNotes;

export const withdrawApplication = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await applicationService.withdraw(req.params.id, req.user!.id);
    res.json({ success: true, message: 'Application withdrawn' });
  } catch (err) { next(err); }
};

export const getJobApplications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const result = await applicationService.getJobApplications(req.params.jobId, req.user!.id, { status }, Number(page), Number(limit));
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const shortlistApplication = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const application = await applicationService.toggleShortlist(req.params.id, req.user!.id);
    res.json({ success: true, data: application });
  } catch (err) { next(err); }
};

export const bulkUpdateStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { applicationIds, status, note } = req.body;
    const result = await applicationService.bulkUpdateStatus(applicationIds, req.user!.id, status, note);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const exportCsv = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const jobId = req.query.jobId as string | undefined;
    const csv = await applicationService.exportCsv(req.user!.id, jobId);
    res.set({
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="candidates-export.csv"',
    });
    res.send(csv);
  } catch (err) { next(err); }
};

export const getRecruiterApplications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 50, status, jobId, search } = req.query;
    const result = await applicationService.getRecruiterApplications(
      req.user!.id,
      { status, jobId, search },
      Number(page),
      Number(limit)
    );
    res.json({ success: true, data: result.applications, total: result.total });
  } catch (err) { next(err); }
};
