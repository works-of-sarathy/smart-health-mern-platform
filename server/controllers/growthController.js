import GrowthRecord from '../models/GrowthRecord.js';

export const logGrowth = async (req, res, next) => {
  try {
    const { name, gender, age, height, weight } = req.body;
    if (!age || !height || !weight || age < 1 || age > 18 || height < 40 || weight < 5)
      return res.status(400).json({ error: 'Invalid measurements. Age: 1–18, Height: 40+cm, Weight: 5+kg' });
    const record = await GrowthRecord.create({ user: req.user._id, name: name || 'Child', gender, age, height, weight });
    res.status(201).json(record);
  } catch (err) { next(err); }
};

export const getGrowthRecords = async (req, res, next) => {
  try {
    const records = await GrowthRecord.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (err) { next(err); }
};

export const deleteGrowthRecord = async (req, res, next) => {
  try {
    const record = await GrowthRecord.findOne({ _id: req.params.id, user: req.user._id });
    if (!record) return res.status(404).json({ error: 'Record not found' });
    await record.deleteOne();
    res.json({ message: 'Record deleted' });
  } catch (err) { next(err); }
};