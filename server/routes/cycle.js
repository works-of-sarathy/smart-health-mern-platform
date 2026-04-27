import { Router } from 'express';
import protect from '../middleware/protect.js';
import { trackCycle, getCycleHistory } from '../controllers/cycleController.js';
const router = Router();
router.post('/',       protect, trackCycle);
router.get('/history', protect, getCycleHistory);
export default router;