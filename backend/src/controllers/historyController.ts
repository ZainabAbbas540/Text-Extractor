// --- START OF FILE backend/src/controllers/historyController.ts ---

import { Response, NextFunction } from 'express';
import db from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';

export const getExtractionHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  try {
    // --- THIS QUERY IS THE CORE OF THE FIX ---
    // We use ROW_NUMBER() OVER (ORDER BY createdAt ASC) to generate a sequential
    // number for each user's extractions, starting from 1 for their oldest entry.
    // We select the original 'id' for React keys and the new 'user_extraction_id' for display.
    const sql = `
      SELECT 
        id, 
        imagePath, 
        extractedText, 
        createdAt,
        ROW_NUMBER() OVER (ORDER BY createdAt ASC) as user_extraction_id
      FROM extractions 
      WHERE user_id = ? 
      ORDER BY createdAt DESC
    `;

    const [history] = await db.query(sql, [userId]);
    res.json(history);
  } catch (error) {
    next(error);
  }
};