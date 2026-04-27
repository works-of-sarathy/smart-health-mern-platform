import { Router } from 'express';
import protect from '../middleware/protect.js';
import { getMe, updateProfile } from '../controllers/authController.js';

const router = Router();

router.get('/', protect, getMe);
router.put('/', protect, updateProfile);

export default router;