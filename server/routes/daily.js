import { Router } from 'express';
import protect from '../middleware/protect.js';
import { getToday, updateToday, getWeeklyLogs } from '../controllers/dailyController.js';
const router = Router();
router.get('/today',     protect, getToday);
router.patch('/today',   protect, updateToday);
router.get('/weekly',    protect, getWeeklyLogs);
export default router;