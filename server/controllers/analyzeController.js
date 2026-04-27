import AnalysisRecord from '../models/AnalysisRecord.js';
import { getBmiCategory, calcCalories, calcWater } from '../utils/healthCalc.js';

export const analyze = async (req, res, next) => {
  try {
    const { weight, height, age, gender, goal, activity } = req.body;
    if (!weight || !height) return res.status(400).json({ error: 'Weight and height required' });

    const bmi = +(weight / ((height / 100) ** 2)).toFixed(1);
    const category = getBmiCategory(bmi);
    const calories = calcCalories(weight, height, age || 25, gender || 'male', activity || 'moderate');
    const water = calcWater(weight, activity || 'moderate');

    const record = await AnalysisRecord.create({
      user: req.user._id, gender, weight, height, age, bmi,
      category: category.label, categoryColor: category.color,
      goal, calories, water, activity,
    });

    res.status(201).json({ bmi, category, calories, water, record });
  } catch (err) { next(err); }
};

export const getHistory = async (req, res, next) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    const records = await AnalysisRecord.find({ user: req.user._id })
      .sort({ createdAt: -1 }).limit(+limit).skip(+skip);
    res.json(records);
  } catch (err) { next(err); }
};

export const getWeeklyStats = async (req, res, next) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const records = await AnalysisRecord.find({
      user: req.user._id, createdAt: { $gte: sevenDaysAgo },
    }).sort({ createdAt: 1 });
    res.json(records);
  } catch (err) { next(err); }
};