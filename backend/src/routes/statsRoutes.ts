import { Router } from 'express';
import { getCombinedStats } from '../controllers/statsController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// This single endpoint provides all data for the dashboard and analytics pages.
router.get('/combined', protect, getCombinedStats);

export default router;