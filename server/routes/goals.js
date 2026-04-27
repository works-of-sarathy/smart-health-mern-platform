import { Router } from 'express';
import protect from '../middleware/protect.js';
import Goal from '../models/Goal.js';
const router = Router();

router.get('/', protect, async (req, res, next) => {
  try { res.json(await Goal.find({ user: req.user._id }).sort({ createdAt: -1 })); }
  catch (err) { next(err); }
});
router.post('/', protect, async (req, res, next) => {
  try { res.status(201).json(await Goal.create({ ...req.body, user: req.user._id })); }
  catch (err) { next(err); }
});
router.patch('/:id', protect, async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $set: req.body }, { new: true });
    if (!goal) return res.status(404).json({ error: 'Goal not found' });
    res.json(goal);
  } catch (err) { next(err); }
});
router.delete('/:id', protect, async (req, res, next) => {
  try {
    await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Goal deleted' });
  } catch (err) { next(err); }
});

export default router;