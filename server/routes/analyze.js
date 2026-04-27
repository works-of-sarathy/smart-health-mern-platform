import { Router } from 'express';
import protect from '../middleware/protect.js';
import { analyze, getHistory, getWeeklyStats } from '../controllers/analyzeController.js';
const router = Router();
router.post('/',          protect, analyze);
router.get('/history',    protect, getHistory);
router.get('/weekly',     protect, getWeeklyStats);
export default router;