import { Request, Response, NextFunction } from 'express';
import { companyService } from '../services/company.service';

export class CompanyController {
  async createCompany(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      const company = await companyService.createCompany(req.user!.id, data);
      res.status(201).json({ success: true, data: company });
    } catch (error) {
      next(error);
    }
  }

  async getCompany(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      const company = await companyService.getCompany(slug);
      res.json({ success: true, data: company });
    } catch (error) {
      next(error);
    }
  }

  async listCompanies(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 20, ...filters } = req.query;
      const { companies, total } = await companyService.listCompanies(filters, Number(page), Number(limit));
      res.json({ success: true, data: companies, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async searchCompanies(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, page = 1, limit = 20 } = req.query;
      const { companies, total } = await companyService.searchCompanies(String(q), Number(page), Number(limit));
      res.json({ success: true, data: companies, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async updateCompany(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = req.body;
      const company = await companyService.updateCompany(id, req.user!.id, data);
      res.json({ success: true, data: company });
    } catch (error) {
      next(error);
    }
  }

  async getCompanyJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;
      const { jobs, total } = await companyService.getCompanyJobs(id, Number(page), Number(limit));
      res.json({ success: true, data: jobs, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
      next(error);
    }
  }

  async getMembers(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const members = await companyService.getMembers(id);
      res.json({ success: true, data: members });
    } catch (error) {
      next(error);
    }
  }

  async inviteMember(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { email, role } = req.body;
      const invite = await companyService.inviteMember(id, req.user!.id, email, role);
      res.status(201).json({ success: true, data: invite });
    } catch (error) {
      next(error);
    }
  }

  async updateMemberRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { id, userId } = req.params;
      const { role } = req.body;
      const member = await companyService.updateMemberRole(id, req.user!.id, userId, role);
      res.json({ success: true, data: member });
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req: Request, res: Response, next: NextFunction) {
    try {
      const { id, userId } = req.params;
      await companyService.removeMember(id, req.user!.id, userId);
      res.json({ success: true, data: null });
    } catch (error) {
      next(error);
    }
  }

  async joinByInvite(req: Request, res: Response, next: NextFunction) {
    try {
      const { code } = req.body;
      const member = await companyService.joinCompany(req.user!.id, code);
      res.status(201).json({ success: true, data: member });
    } catch (error) {
      next(error);
    }
  }
}

export const companyController = new CompanyController();

// Named exports for route compatibility
export const listCompanies = companyController.listCompanies.bind(companyController);
export const createCompany = companyController.createCompany.bind(companyController);
export const joinCompany = companyController.joinByInvite.bind(companyController);
export const getCompany = companyController.getCompany.bind(companyController);
export const updateCompany = companyController.updateCompany.bind(companyController);
export const getCompanyJobs = companyController.getCompanyJobs.bind(companyController);
export const getMembers = companyController.getMembers.bind(companyController);
export const inviteMember = companyController.inviteMember.bind(companyController);
export const updateMemberRole = companyController.updateMemberRole.bind(companyController);
export const removeMember = companyController.removeMember.bind(companyController);
