// --- START OF FILE backend/src/controllers/authController.ts ---

import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/db';
import { IUser } from '../models/User';

export const signup = async (req: Request, res: Response, next: NextFunction) => {
  const { name, email, password } = req.body;
  try {
    // 1. Validation and User Existence Check
    if (!name || !email || !password) {
      return res.status(400).json({ msg: 'Please enter all fields' });
    }
    if (password.length < 6) {
        return res.status(400).json({ msg: 'Password must be at least 6 characters' });
    }
    const [existingUsers] = await db.query('SELECT email FROM users WHERE email = ?', [email]);
    if ((existingUsers as any[]).length > 0) {
      return res.status(400).json({ msg: 'User with this email already exists' });
    }

    // 2. Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Insert user into database
    const sql = `
      INSERT INTO users (name, email, password) 
      VALUES (?, ?, ?)
    `;
    const values = [name, email, hashedPassword];
    const [result] = await db.query(sql, values);
    const insertId = (result as any).insertId;
    
    // 4. Fetch the newly created user record
    const [newUsers] = await db.query('SELECT * FROM users WHERE id = ?', [insertId]);
    const newUser = (newUsers as any[])[0];

    // 5. Create JWT Token (THE FIX IS HERE)
    const payload = { user: { id: newUser.id } };

    // Use 'await' to ensure the function waits for the token to be signed
    // before proceeding. This solves the race condition.
    const token = await jwt.sign(
        payload, 
        process.env.JWT_SECRET as string, 
        { expiresIn: '5h' }
    );
    
    // 6. Send the successful response with the token and user data
    const { password: _, ...userDataToSend } = newUser; // Exclude password from response
    res.status(201).json({ token, user: userDataToSend });

  } catch (error) {
    console.error("SIGNUP ERROR:", error);
    next(error); // Pass to global error handler
  }
};

// Also fixing the login function for consistency
export const login = async (req: Request, res: Response, next: NextFunction) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ msg: 'Please enter all fields' });
    }
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = (users as IUser[])[0];
    if (!user) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    const isMatch = await bcrypt.compare(password, user.password as string);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    
    // Create JWT Token (THE FIX IS HERE)
    const payload = { user: { id: user.id } };

    const token = await jwt.sign(
        payload, 
        process.env.JWT_SECRET as string, 
        { expiresIn: '5h' }
    );
      
    const { password: _, ...userDataToSend } = user;
    res.json({ token, user: userDataToSend });

  } catch (error) {
    next(error);
  }
};