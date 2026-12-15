import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import * as OfferController from '../controllers/offer.controller';

const router = Router();

router.get('/', authenticate, OfferController.listOffers);
router.post('/', authenticate, requireRole('RECRUITER'), OfferController.createOffer);
router.get('/:id', authenticate, OfferController.getOffer);
router.put('/:id', authenticate, requireRole('RECRUITER'), OfferController.updateOffer);
router.post('/:id/send', authenticate, requireRole('RECRUITER'), OfferController.sendOffer);
router.put('/:id/respond', authenticate, requireRole('JOB_SEEKER'), OfferController.respondToOffer);
router.delete('/:id/withdraw', authenticate, requireRole('RECRUITER'), OfferController.withdrawOffer);

export default router;
