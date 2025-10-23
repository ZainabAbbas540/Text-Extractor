// --- START OF FILE backend/src/controllers/extractionController.ts ---

import { Response, NextFunction } from 'express';
import { performOCR, performOCR_onPDF } from '../services/ocrService';
import db from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';
import fs from 'fs';
import path from 'path';

// --- UPDATED AND ROBUST FUNCTION for single uploads ---
export const extractTextFromImage = async (req: AuthRequest, res: Response, next: NextFunction) => {
  console.log('--- [Controller]: Single file extraction process initiated. ---');
  
  const file = req.file;
  if (!file) {
    console.error('[Controller]: Multer failed to provide a file object.');
    return res.status(400).json({ msg: 'No file was uploaded.' });
  }

  console.log('[Controller]: File received from multer:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    path: file.path,
    size: file.size,
  });

  const userId = req.user?.id;
  let extractedText = '';

  try {
    const absoluteFilePath = path.resolve(file.path);
    console.log(`[Controller]: Processing file with absolute path: ${absoluteFilePath}`);

    // Check if the file is a PDF or an image and call the appropriate service
    if (file.mimetype === 'application/pdf') {
        console.log('[Controller]: File is a PDF. Calling performOCR_onPDF...');
        extractedText = await performOCR_onPDF(absoluteFilePath);
    } else {
        console.log('[Controller]: File is an image. Calling performOCR...');
        extractedText = await performOCR(absoluteFilePath);
    }

    console.log('[Controller]: OCR service completed successfully.');

    // Save the extraction record to the database
    console.log('[Controller]: Saving extraction record to the database...');
    await db.query(
      'INSERT INTO extractions (user_id, imagePath, extractedText) VALUES (?, ?, ?)',
      [userId, file.path, extractedText]
    );
    console.log('[Controller]: Database record saved.');

    // Send the successful response to the frontend
    res.json({ extractedText });

  } catch (error) {
    // This will catch any error from the ocrService or database and log it
    console.error('--- [Controller]: A CRITICAL ERROR occurred during the extraction process. ---');
    console.error(error);
    // Pass the error to the global error handler
    next(error);
  } finally {
    // This block will run whether the process succeeded or failed.
    // We must clean up the uploaded file to prevent clutter.
    console.log(`[Controller]: Cleaning up uploaded file: ${file.path}`);
    fs.unlink(file.path, (err) => {
      if (err) console.error(`[Controller]: Failed to delete the temp file ${file.path}:`, err);
      else console.log(`[Controller]: Successfully deleted temp file: ${file.path}`);
    });
  }
};

// --- UPDATED AND ROBUST FUNCTION for batch processing ---
export const extractTextFromBatch = async (req: AuthRequest, res: Response, next: NextFunction) => {
  console.log('--- [Controller]: Batch file extraction process initiated. ---');
  const files = req.files as Express.Multer.File[];

  if (!files || files.length === 0) {
    console.error('[Controller]: Multer failed to provide any files for batch processing.');
    return res.status(400).json({ msg: 'At least one file is required for batch processing.' });
  }

  console.log(`[Controller]: Received ${files.length} files for batch processing.`);
  const userId = req.user?.id;

  try {
    const results = await Promise.allSettled(
      files.map(async (file) => {
        const absoluteFilePath = path.resolve(file.path);
        console.log(`[Batch Worker]: Processing ${file.originalname}`);
        let extractedText = '';

        if (file.mimetype === 'application/pdf') {
            extractedText = await performOCR_onPDF(absoluteFilePath);
        } else {
            extractedText = await performOCR(absoluteFilePath);
        }
        
        await db.query(
          'INSERT INTO extractions (user_id, imagePath, extractedText) VALUES (?, ?, ?)',
          [userId, file.path, extractedText]
        );

        return {
          originalName: file.originalname,
          extractedText,
        };
      })
    );
    
    console.log('[Controller]: Batch processing finished. Formatting response.');
    
    const responseData = results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return { ...result.value, success: true };
      } else {
        console.error(`[Controller]: FAILED to process file ${files[index].originalname} in batch:`, result.reason);
        return {
          originalName: files[index].originalname,
          error: 'Failed to process this file.',
          success: false,
        };
      }
    });

    res.json(responseData);

  } catch (error) {
    console.error('--- [Controller]: A CRITICAL UNEXPECTED ERROR occurred during the batch process. ---');
    console.error(error);
    next(error);
  } finally {
      console.log('[Controller]: Cleaning up all batch files.');
      files.forEach(file => {
        fs.unlink(file.path, (err) => {
            if (err) console.error(`[Controller]: Failed to delete batch temp file ${file.path}:`, err);
        });
      });
  }
};