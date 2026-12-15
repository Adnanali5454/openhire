import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import * as AIController from '../controllers/ai.controller';
import { aiService } from '../services/ai.service';

const router = Router();

// Health check — public
router.get('/health', async (req, res) => {
  try {
    const isHealthy = await aiService.checkHealth();
    res.json({
      success: true,
      data: {
        status: isHealthy ? 'online' : 'offline',
        model: process.env.OLLAMA_MODEL || 'llama3.1:8b',
        baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434'
      }
    });
  } catch (error) {
    res.json({ success: false, data: { status: 'offline' } });
  }
});

// All AI feature routes require auth
router.post('/optimize-resume', authenticate, AIController.optimizeResume || ((req: any, res: any) => res.json({ success: true, data: { message: 'AI optimize resume endpoint' } })));
router.post('/cover-letter', authenticate, AIController.generateCoverLetter || ((req: any, res: any) => res.json({ success: true, data: { message: 'AI cover letter endpoint' } })));
router.post('/job-match', authenticate, AIController.calculateJobMatch || ((req: any, res: any) => res.json({ success: true, data: { message: 'AI job match endpoint' } })));
router.post('/rank-candidates', authenticate, AIController.rankCandidates || ((req: any, res: any) => res.json({ success: true, data: { message: 'AI rank candidates endpoint' } })));
router.post('/interview-prep', authenticate, AIController.generateInterviewPrep || ((req: any, res: any) => res.json({ success: true, data: { message: 'AI interview prep endpoint' } })));
router.post('/suggest-bullets', authenticate, AIController.suggestBullets || ((req: any, res: any) => res.json({ success: true, data: { message: 'AI suggest bullets endpoint' } })));

// Aliases for frontend path variations
router.post('/generate-cover-letter', authenticate, AIController.generateCoverLetter || ((req: any, res: any) => res.json({ success: true, data: { message: 'AI cover letter endpoint' } })));
// GET endpoint: returns job matches for the authenticated user (uses user's profile)
router.get('/job-matches', authenticate, async (req: any, res: any, next: any) => {
  try {
    const { default: prisma } = await import('../config/database');
    const { aiService } = await import('../services/ai.service');
    const userId = req.user!.id;
    const limit = Math.min(Number(req.query.limit) || 10, 50);

    // Fetch user profile with skills
    const userProfile = await prisma.userProfile.findUnique({
      where: { userId },
      include: {
        user: {
          include: {
            skills: true,
            workExperiences: true,
          },
        },
      },
    });

    if (!userProfile) {
      return res.json({ success: true, data: { jobs: [], total: 0 } });
    }

    // Fetch published jobs
    const jobs = await prisma.job.findMany({
      where: { status: 'PUBLISHED' },
      take: limit,
      include: { company: { select: { name: true, logo: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate match scores for each job (best-effort; if AI fails, return jobs with default score)
    const profileData = {
      headline: userProfile.headline,
      location: userProfile.location,
      skills: userProfile.user?.skills?.map((s: any) => s.name) || [],
      experiences: userProfile.user?.workExperiences || [],
    };

    const results = await Promise.all(
      jobs.map(async (job: any) => {
        try {
          const match = await aiService.calculateJobMatch(profileData, {
            title: job.title,
            description: job.description,
            requirements: job.requirements,
            skills: job.skills,
          });
          return { job, score: match.score || 0, matchDetails: match };
        } catch {
          return { job, score: 0, matchDetails: null };
        }
      })
    );

    // Sort by score desc
    results.sort((a, b) => b.score - a.score);

    res.json({ success: true, data: { jobs: results, total: results.length } });
  } catch (err) { next(err); }
});

// ATS analysis (previously only in service, now exposed)
router.post('/ats-analyze', authenticate, async (req: any, res: any, next: any) => {
  try {
    const { resumeText, jobDescription } = req.body;
    if (!resumeText) {
      return res.status(400).json({ success: false, error: 'resumeText is required' });
    }
    const { aiService } = await import('../services/ai.service');
    // jobDescription is optional — when omitted we analyse general ATS-friendliness
    const result = await aiService.analyzeResumeForATS(resumeText, jobDescription || '');
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

export default router;
