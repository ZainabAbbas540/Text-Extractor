// --- START OF FILE backend/src/controllers/statsController.ts ---

import { Response, NextFunction } from 'express';
import db from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';

export const getCombinedStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  try {
    // --- Query 1: Get Total and Monthly Extraction Counts (Unchanged) ---
    const [totals] = await db.query(
      `SELECT
        (SELECT COUNT(*) FROM extractions WHERE user_id = ?) AS totalExtractions,
        (SELECT COUNT(*) FROM extractions WHERE user_id = ? AND MONTH(createdAt) = MONTH(CURRENT_DATE()) AND YEAR(createdAt) = YEAR(CURRENT_DATE())) AS extractionsThisMonth`,
      [userId, userId]
    );

    // --- Query 2: Get the 4 Most Recent Extractions (THIS QUERY IS UPDATED) ---
    // We use a Common Table Expression (CTE) to first number all of the user's extractions,
    // and then we select the most recent 4 from that numbered set.
    const recentExtractionsSql = `
      WITH NumberedExtractions AS (
        SELECT
          id,
          imagePath,
          extractedText,
          createdAt,
          ROW_NUMBER() OVER (ORDER BY createdAt ASC) AS user_extraction_id
        FROM extractions
        WHERE user_id = ?
      )
      SELECT *
      FROM NumberedExtractions
      ORDER BY createdAt DESC
      LIMIT 4;
    `;
    const [recentExtractions] = await db.query(recentExtractionsSql, [userId]);

    // --- Query 3: Get Daily Extractions for the Last 7 Days (Unchanged) ---
    const [dailyCounts] = await db.query(
        `SELECT DATE(createdAt) as date, COUNT(*) as count 
         FROM extractions 
         WHERE user_id = ? AND createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY) 
         GROUP BY DATE(createdAt) 
         ORDER BY DATE(createdAt) ASC`,
      [userId]
    );
    
    // --- Data Processing and Response (Unchanged) ---
    const dailyDataMap = new Map((dailyCounts as any[]).map(item => [new Date(item.date).toISOString().split('T')[0], item.count]));
    const last7DaysData = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        last7DaysData.push({
            date: dateString,
            count: dailyDataMap.get(dateString) || 0,
        });
    }

    res.json({
      totalExtractions: (totals as any)[0].totalExtractions,
      extractionsThisMonth: (totals as any)[0].extractionsThisMonth,
      recentExtractions,
      dailyExtractions: last7DaysData,
    });

  } catch (error) {
    next(error);
  }
};