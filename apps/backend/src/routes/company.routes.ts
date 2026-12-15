import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as CompanyController from '../controllers/company.controller';

const router = Router();

router.get('/', optionalAuth, CompanyController.listCompanies);
router.post('/', authenticate, requireRole('RECRUITER'), CompanyController.createCompany);
router.post('/join', authenticate, requireRole('RECRUITER'), CompanyController.joinCompany);
// Recruiter's own company — must be before /:slug catch-all
router.get('/mine', authenticate, requireRole('RECRUITER'), async (req: any, res: any, next: any) => {
  try {
    const prisma = require('../config/database').default;
    const member = await prisma.companyMember.findFirst({
      where: { userId: req.user.id },
      include: { company: true },
    });
    if (!member) {
      return res.json({ success: true, data: null });
    }
    res.json({ success: true, data: member.company });
  } catch (err) { next(err); }
});
router.get('/:slug', optionalAuth, CompanyController.getCompany);
router.put('/:id', authenticate, CompanyController.updateCompany);
router.get('/:id/jobs', optionalAuth, CompanyController.getCompanyJobs);
router.get('/:id/members', authenticate, CompanyController.getMembers);
router.post('/:id/invite', authenticate, CompanyController.inviteMember);
router.put('/:id/members/:userId', authenticate, CompanyController.updateMemberRole);
router.delete('/:id/members/:userId', authenticate, CompanyController.removeMember);

export default router;
