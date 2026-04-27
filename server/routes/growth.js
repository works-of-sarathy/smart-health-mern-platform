import { Router } from 'express';
import protect from '../middleware/protect.js';
import { logGrowth, getGrowthRecords, deleteGrowthRecord } from '../controllers/growthController.js';
const router = Router();
router.post('/',         protect, logGrowth);
router.get('/',          protect, getGrowthRecords);
router.delete('/:id',    protect, deleteGrowthRecord);
export default router;