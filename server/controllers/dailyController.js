import DailyLog from '../models/DailyLog.js';

const todayStr = () => new Date().toISOString().slice(0, 10);

export const getToday = async (req, res, next) => {
  try {
    let log = await DailyLog.findOne({ user: req.user._id, date: todayStr() });
    if (!log) log = { water: 0, sleepHrs: 0, workoutMins: 0, steps: 0, mood: 'okay', food: [], calGoal: 2000, date: todayStr() };
    res.json(log);
  } catch (err) { next(err); }
};

export const updateToday = async (req, res, next) => {
  try {
    const allowed = ['water', 'sleepHrs', 'workoutMins', 'steps', 'mood', 'food', 'calGoal', 'notes'];
    const update = {};
    allowed.forEach((k) => { if (req.body[k] !== undefined) update[k] = req.body[k]; });
    const log = await DailyLog.findOneAndUpdate(
      { user: req.user._id, date: todayStr() },
      { $set: update },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json(log);
  } catch (err) { next(err); }
};

export const getWeeklyLogs = async (req, res, next) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const logs = await DailyLog.find({ user: req.user._id, date: { $gte: sevenDaysAgo } }).sort({ date: 1 });
    res.json(logs);
  } catch (err) { next(err); }
};