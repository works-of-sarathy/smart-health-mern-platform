import 'dotenv/config';   // ← MUST be line 1
//Temporary
console.log('JWT_SECRET loaded:', !!process.env.JWT_SECRET);
console.log('MONGO_URI loaded:',  !!process.env.MONGO_URI);
//end of temp
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import connectDB from './config/db.js';
import errorHandler from './middleware/errorHandler.js';

import authRoutes    from './routes/auth.js';
import analyzeRoutes from './routes/analyze.js';
import predictRoutes from './routes/predict.js';
import cycleRoutes   from './routes/cycle.js';
import dailyRoutes   from './routes/daily.js';
import growthRoutes  from './routes/growth.js';
import goalRoutes    from './routes/goals.js';
import profileRoutes from './routes/profile.js';

const app = express();
connectDB();

// Rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
});

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10kb' }));
app.use('/api/', limiter);

// Routes
app.use('/api/auth',    authRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/predict', predictRoutes);
app.use('/api/cycle',   cycleRoutes);
app.use('/api/daily',   dailyRoutes);
app.use('/api/growth',  growthRoutes);
app.use('/api/goals',   goalRoutes);
app.use('/api/profile', profileRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// History clear
import protect from './middleware/protect.js';
import AnalysisRecord from './models/AnalysisRecord.js';
app.delete('/api/history/analysis', protect, async (req, res, next) => {
  try {
    await AnalysisRecord.deleteMany({ user: req.user._id });
    res.json({ message: 'Analysis history cleared' });
  } catch (err) { next(err); }
});

app.use(errorHandler);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));