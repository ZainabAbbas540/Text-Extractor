// --- START OF FILE backend/src/routes/extractionRoutes.ts ---

import { Router } from 'express';
import { extractTextFromImage, extractTextFromBatch } from '../controllers/extractionController';
import { protect } from '../middleware/authMiddleware';
import multer from 'multer';
import path from 'path';

// Configure where to store uploaded files temporarily
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    // Create a unique filename to prevent conflicts
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

// Configure multer with storage, file size limits, and the file filter
const upload = multer({
  storage: storage,
  limits: { fileSize: 10000000 }, // 10MB limit per file
  fileFilter: (req, file, cb) => {
    // Define the allowed file types using a regular expression
    const allowedFileTypes = /jpeg|jpg|png|gif|webp|pdf/;
    
    // Check the file extension
    const isValidExtension = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
    
    // Check the MIME type
    const isValidMimeType = allowedFileTypes.test(file.mimetype);

    if (isValidMimeType && isValidExtension) {
      // If valid, allow the upload
      return cb(null, true);
    } else {
      // If invalid, reject the file
      cb(new Error('Invalid file type: Only images and PDF files are allowed.'));
    }
  },
});

const router = Router();

// Route for single file extraction. It requires authentication (protect)
// and uses multer to handle a single file from a form field named 'image'.
router.post('/', protect, upload.single('image'), extractTextFromImage);

// Route for batch file extraction. It also requires authentication and uses
// multer to handle up to 10 files from a form field named 'images'.
router.post('/batch', protect, upload.array('images', 10), extractTextFromBatch);

export default router;