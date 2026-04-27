import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startDate:   String,
  cycleLen:    Number,
  periodDur:   Number,
  nextDate:    String,
  daysLeft:    Number,
  calendarRows:{ type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });
schema.index({ user: 1, createdAt: -1 });
export default mongoose.model('MenstrualCycle', schema);