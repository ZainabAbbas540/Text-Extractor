// --- START OF FILE backend/src/routes/userRoutes.ts ---

import { Router } from 'express';
import {
  updateUserProfile,
  changeUserPassword,
  deleteUserAccount,
} from '../controllers/userController';
import { protect } from '../middleware/authMiddleware';

// Initialize a new Express router instance
const router = Router();

// Apply the 'protect' middleware to ALL routes defined in this file.
// This means a valid JWT token must be provided in the 'x-auth-token' header
// for any of these endpoints to be accessed.
router.use(protect);

/**
 * @route   PUT /api/users/profile
 * @desc    Update a user's profile information (name and email)
 * @access  Private
 */
router.put('/profile', updateUserProfile);

/**
 * @route   PUT /api/users/change-password
 * @desc    Change the current user's password
 * @access  Private
 */
router.put('/change-password', changeUserPassword);

/**
 * @route   DELETE /api/users/delete-account
 * @desc    Delete the current user's account and all associated data
 * @access  Private
 */
router.delete('/delete-account', deleteUserAccount);

export default router;