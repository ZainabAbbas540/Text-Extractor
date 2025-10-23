// --- START OF FILE backend/src/controllers/translateController.ts ---

import { Response, NextFunction } from 'express';
import { translate } from '@vitalets/google-translate-api';
import { AuthRequest } from '../middleware/authMiddleware';

export const translateText = async (req: AuthRequest, res: Response, next: NextFunction) => {
  // Get the text and target language from the frontend's request body.
  const { text, targetLang } = req.body;

  if (!text || !targetLang) {
    return res.status(400).json({ msg: 'Text and target language are required.' });
  }

  try {
    console.log(`[Translate Controller]: Translating text to "${targetLang}" using Google Translate...`);
    
    // --- THE NEW TRANSLATION LOGIC ---
    // Call the google-translate-api library. It does not require an API key.
    const { text: translated } = await translate(text, { to: targetLang });
    
    console.log('[Translate Controller]: Translation successful.');
    // Send the translated text back to the frontend in the expected format.
    res.json({ translatedText: translated });

  } catch (error) {
    console.error('\n--- [Translate Controller]: GOOGLE TRANSLATE API ERROR ---');
    console.error('This error can occur if Google temporarily blocks the server\'s IP. It usually resolves on its own.');
    console.error(error);
    
    // Send a user-friendly error to the frontend.
    next(new Error('Translation service is currently unavailable. Please try again later.'));
  }
};