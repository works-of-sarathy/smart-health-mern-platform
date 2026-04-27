import { Router } from 'express';
import protect from '../middleware/protect.js';
import { predict, getPredictHistory } from '../controllers/predictController.js';
const router = Router();
router.post('/',       protect, predict);
router.get('/history', protect, getPredictHistory);
export default router;