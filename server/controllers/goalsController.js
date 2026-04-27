import Goal from '../models/Goal.js';

// GET /api/goals — fetch all goals for current user
export const getGoals = async (req, res, next) => {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(goals);
  } catch (err) { next(err); }
};

// POST /api/goals — create a new goal
export const createGoal = async (req, res, next) => {
  try {
    const { title, type, target, unit, deadline, notes } = req.body;
    if (!title || !target) return res.status(400).json({ error: 'Title and target are required.' });
    const goal = await Goal.create({
      user: req.user._id,
      title: title.trim(),
      type: type || 'custom',
      target: +target,
      unit: unit || '',
      deadline: deadline || null,
      notes: notes || '',
    });
    res.status(201).json(goal);
  } catch (err) { next(err); }
};

// PATCH /api/goals/:id — update progress or completion
export const updateGoal = async (req, res, next) => {
  try {
    const allowed = ['title', 'progress', 'completed', 'completedAt', 'notes', 'target', 'deadline'];
    const update = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k]; });

    // Auto-set completedAt when marking complete
    if (update.completed === true && !update.completedAt) {
      update.completedAt = new Date();
    }
    if (update.completed === false) {
      update.completedAt = null;
    }

    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!goal) return res.status(404).json({ error: 'Goal not found or access denied.' });
    res.json(goal);
  } catch (err) { next(err); }
};

// DELETE /api/goals/:id — remove a goal
export const deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ error: 'Goal not found or access denied.' });
    res.json({ message: 'Goal deleted successfully.' });
  } catch (err) { next(err); }
};

// GET /api/goals/stats — streak & completion stats
export const getGoalStats = async (req, res, next) => {
  try {
    const total     = await Goal.countDocuments({ user: req.user._id });
    const completed = await Goal.countDocuments({ user: req.user._id, completed: true });
    const active    = total - completed;

    // Completion streak — consecutive days with at least 1 goal completed
    const recentCompleted = await Goal.find({
      user: req.user._id,
      completed: true,
      completedAt: { $exists: true, $ne: null },
    }).sort({ completedAt: -1 }).limit(30).lean();

    let streak = 0;
    const days = new Set(
      recentCompleted.map(g => new Date(g.completedAt).toISOString().slice(0, 10))
    );
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      if (days.has(d.toISOString().slice(0, 10))) {
        streak++;
      } else {
        break;
      }
    }

    res.json({ total, completed, active, streak, completionRate: total ? Math.round((completed / total) * 100) : 0 });
  } catch (err) { next(err); }
};