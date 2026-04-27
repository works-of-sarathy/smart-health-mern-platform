import MenstrualCycle from '../models/MenstrualCycle.js';

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const trackCycle = async (req, res, next) => {
  try {
    const { startDate, cycleLen = 28, periodDur = 5 } = req.body;
    if (!startDate) return res.status(400).json({ error: 'Start date required' });

    const start = new Date(startDate);
    const next = new Date(start);
    next.setDate(next.getDate() + +cycleLen);
    const daysLeft = Math.max(0, Math.round((next - new Date()) / 86400000));

    const calendarRows = [0, 1, 2].map((i) => {
      const pS = new Date(start); pS.setDate(pS.getDate() + cycleLen * i);
      const pE = new Date(pS);    pE.setDate(pE.getDate() + +periodDur - 1);
      const fS = new Date(pS);    fS.setDate(fS.getDate() + Math.round(cycleLen / 2) - 3);
      const fE = new Date(pS);    fE.setDate(fE.getDate() + Math.round(cycleLen / 2) + 2);
      const oD = new Date(pS);    oD.setDate(oD.getDate() + Math.round(cycleLen / 2) - 2);
      return { cycle: i + 1, pStart: fmt(pS), pEnd: fmt(pE), oDay: fmt(oD), fStart: fmt(fS), fEnd: fmt(fE) };
    });

    const record = await MenstrualCycle.create({
      user: req.user._id, startDate, cycleLen: +cycleLen, periodDur: +periodDur,
      nextDate: fmt(next), daysLeft, calendarRows,
    });

    res.status(201).json({ record, nextDate: fmt(next), daysLeft, cycleLen: +cycleLen, periodDur: +periodDur, calendarRows });
  } catch (err) { next(err); }
};

export const getCycleHistory = async (req, res, next) => {
  try {
    const records = await MenstrualCycle.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(12);
    res.json(records);
  } catch (err) { next(err); }
};