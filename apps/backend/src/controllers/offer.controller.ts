import { Request, Response, NextFunction } from 'express';
import { offerService } from '../services/offer.service';

export const createOffer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offer = await offerService.createOffer(req.user!.id, req.body.applicationId, req.body);
    res.status(201).json({ success: true, data: offer });
  } catch (err) { next(err); }
};

export const getOfferById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offer = await offerService.getOffer(req.params.id, req.user!.id);
    res.json({ success: true, data: offer });
  } catch (err) { next(err); }
};

// Route alias
export const getOffer = getOfferById;

export const getMyOffers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const result = await offerService.listOffers(req.user!.id, req.user!.role, Number(page), Number(limit), status as string | undefined);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

// Route alias
export const listOffers = getMyOffers;

export const updateOffer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offer = await offerService.updateOffer(req.params.id, req.user!.id, req.body);
    res.json({ success: true, data: offer });
  } catch (err) { next(err); }
};

export const sendOffer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offer = await offerService.sendOffer(req.params.id, req.user!.id);
    res.json({ success: true, data: offer });
  } catch (err) { next(err); }
};

export const respondToOffer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offer = await offerService.respondToOffer(req.params.id, req.user!.id, req.body.response || req.body.status, req.body.counterData);
    res.json({ success: true, data: offer });
  } catch (err) { next(err); }
};

export const withdrawOffer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offer = await offerService.withdrawOffer(req.params.id, req.user!.id);
    res.json({ success: true, data: offer });
  } catch (err) { next(err); }
};

export const acceptOffer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offer = await offerService.respondToOffer(req.params.id, req.user!.id, 'ACCEPTED');
    res.json({ success: true, data: offer });
  } catch (err) { next(err); }
};

export const declineOffer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offer = await offerService.respondToOffer(req.params.id, req.user!.id, 'DECLINED');
    res.json({ success: true, data: offer });
  } catch (err) { next(err); }
};

export const revokeOffer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offer = await offerService.withdrawOffer(req.params.id, req.user!.id);
    res.json({ success: true, data: offer });
  } catch (err) { next(err); }
};
