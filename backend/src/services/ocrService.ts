// --- START OF FILE backend/src/services/ocrService.ts ---

import Tesseract from 'tesseract.js';
import path from 'path';
import fs from 'fs/promises';
import { convert } from 'pdf-poppler';

/**
 * Creates and initializes a Tesseract worker.
 * This is a crucial step to ensure language data is loaded correctly.
 */
const createWorker = async () => {
  const worker = await Tesseract.createWorker('eng', 1, {
    logger: m => console.log(`[Tesseract Worker]: ${m.status} - ${(m.progress * 100).toFixed(2)}%`), // Optional: for detailed logs
  });
  return worker;
};

/**
 * Performs OCR on a single image file using an initialized worker.
 * @param imagePath The absolute path to the image file.
 * @returns The extracted text.
 */
export const performOCR = async (imagePath: string): Promise<string> => {
  // Use path.resolve to ensure we have an absolute path to the image
  const absoluteImagePath = path.resolve(imagePath);
  console.log(`[OCR Service]: Starting OCR for image: ${absoluteImagePath}`);

  let worker;
  try {
    worker = await createWorker();
    const { data: { text } } = await worker.recognize(absoluteImagePath);
    console.log(`[OCR Service]: OCR successful for ${path.basename(absoluteImagePath)}.`);
    return text;
  } catch (error) {
    console.error(`[OCR Service]: CRITICAL OCR ERROR for image ${absoluteImagePath}.`, error);
    throw new Error('Tesseract failed to extract text from the image.');
  } finally {
    // IMPORTANT: Always terminate the worker to free up resources.
    if (worker) {
      await worker.terminate();
      console.log(`[OCR Service]: Tesseract worker terminated for ${path.basename(absoluteImagePath)}.`);
    }
  }
};

/**
 * Handles PDF files by converting them to images and running OCR on each page.
 * @param pdfPath The absolute path to the PDF file.
 * @returns The combined extracted text from all pages.
 */
export const performOCR_onPDF = async (pdfPath: string): Promise<string> => {
    const absolutePdfPath = path.resolve(pdfPath);
    console.log(`[OCR Service]: Starting PDF processing for: ${absolutePdfPath}`);
    
    const outputDir = path.dirname(absolutePdfPath);
    // Create a unique prefix to avoid filename collisions
    const outputPrefix = `${path.basename(absolutePdfPath, '.pdf')}-${Date.now()}`;
    
    const options = {
        format: 'jpeg',
        out_dir: outputDir,
        out_prefix: outputPrefix,
        page: null // process all pages
    };

    let imageFilesToDelete: string[] = [];

    try {
        // 1. Convert PDF to images
        await convert(absolutePdfPath, options);

        // 2. Find all generated image files
        const files = await fs.readdir(outputDir);
        const generatedImages = files
            .filter(file => file.startsWith(outputPrefix) && (file.endsWith('.jpg') || file.endsWith('.jpeg')))
            .sort(); // Sort to ensure pages are in order

        if (generatedImages.length === 0) {
            throw new Error('PDF conversion to images failed.');
        }

        imageFilesToDelete = generatedImages.map(file => path.join(outputDir, file));

        // 3. Perform OCR on each image and collect text
        let combinedText = '';
        for (const imageFile of generatedImages) {
            const tempImagePath = path.join(outputDir, imageFile);
            const text = await performOCR(tempImagePath);
            combinedText += text + '\n\n--- Page Break ---\n\n';
        }

        return combinedText;

    } catch (error) {
        console.error(`[OCR Service]: CRITICAL PDF PROCESSING ERROR for ${absolutePdfPath}.`, error);
        throw new Error('Failed to extract text from the PDF.');
    } finally {
        // 4. Clean up all temporary image files
        console.log(`[OCR Service]: Cleaning up ${imageFilesToDelete.length} temporary images for ${path.basename(absolutePdfPath)}.`);
        for (const filePath of imageFilesToDelete) {
            await fs.unlink(filePath).catch(err => console.error(`Failed to delete temp file ${filePath}`, err));
        }
    }
};