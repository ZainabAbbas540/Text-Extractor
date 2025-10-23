// --- START OF FILE backend/src/routes/translateRoutes.ts ---

import { Router } from 'express';
import { translateText } from '../controllers/translateController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// This sets up the endpoint at: POST /api/translate
// It is protected, so only logged-in users can access it.
router.post('/', protect, translateText);

export default router;