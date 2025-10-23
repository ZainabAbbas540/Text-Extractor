import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import db from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';
import { IUser } from '../models/User';

// --- 1. Update User Profile (Name & Email) ---
export const updateUserProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { name, email } = req.body;

  try {
    if (!name || !email) {
      return res.status(400).json({ msg: 'Name and email are required.' });
    }

    // Check if the new email is already taken by ANOTHER user
    const [existingUsers] = await db.query('SELECT id, email FROM users WHERE email = ?', [email]);
    const otherUser = (existingUsers as IUser[])[0];
    if (otherUser && otherUser.id?.toString() !== userId) {
      return res.status(400).json({ msg: 'Email is already in use by another account.' });
    }

    // Update the user in the database
    await db.query('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, userId]);
    
    // Fetch the updated user data to send back
    const [updatedUsers] = await db.query('SELECT id, name, email FROM users WHERE id = ?', [userId]);
    const updatedUser = (updatedUsers as IUser[])[0];

    res.json(updatedUser);
  } catch (error) {
    next(error);
  }
};

// --- 2. Change User Password ---
export const changeUserPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { currentPassword, newPassword } = req.body;

  try {
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ msg: 'Please provide both current and new passwords.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ msg: 'New password must be at least 6 characters long.' });
    }

    // Get the current user's hashed password from the DB
    const [users] = await db.query('SELECT password FROM users WHERE id = ?', [userId]);
    const user = (users as IUser[])[0];

    if (!user) {
      return res.status(404).json({ msg: 'User not found.' });
    }

    // Compare the provided current password with the one in the DB
    const isMatch = await bcrypt.compare(currentPassword, user.password as string);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Incorrect current password.' });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update the password in the database
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);

    res.json({ msg: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
};

// --- 3. Delete User Account ---
export const deleteUserAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;

  try {
    // Because we set up our database with `ON DELETE CASCADE`,
    // the database will automatically delete all of this user's extractions
    // when the user is deleted. This makes our job here very simple.
    await db.query('DELETE FROM users WHERE id = ?', [userId]);

    res.json({ msg: 'Account deleted successfully.' });
  } catch (error) {
    next(error);
  }
};