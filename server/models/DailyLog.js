import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date:        { type: String, required: true },
  water:       { type: Number, default: 0 },
  sleepHrs:    { type: Number, default: 0 },
  workoutMins: { type: Number, default: 0 },
  steps:       { type: Number, default: 0 },
  mood:        { type: String, default: 'okay' },
  food:        { type: mongoose.Schema.Types.Mixed, default: [] },
  calGoal:     { type: Number, default: 2000 },
  notes:       String,
}, { timestamps: true });
schema.index({ user: 1, date: -1 });
export default mongoose.model('DailyLog', schema);