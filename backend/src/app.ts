import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db';
import { errorHandler } from './middleware/errorMiddleware';
import authRoutes from './routes/authRoutes';
import extractionRoutes from './routes/extractionRoutes';
import historyRoutes from './routes/historyRoutes';
import statsRoutes from './routes/statsRoutes';
import userRoutes from './routes/userRoutes';
import translateRoutes from './routes/translateRoutes';
// Load environment variables
dotenv.config();
const app = express();

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/extract', extractionRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/translate', translateRoutes);

// Serve uploaded files (optional, for displaying history images on frontend)
app.use('/uploads', express.static('uploads'));

// Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));