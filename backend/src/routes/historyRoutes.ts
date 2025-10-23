import { Router } from 'express';
import { getExtractionHistory } from '../controllers/historyController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.get('/', protect, getExtractionHistory);

export default router;