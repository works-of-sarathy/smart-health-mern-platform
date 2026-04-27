import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  gender:        String,
  weight:        Number,
  height:        Number,
  age:           Number,
  bmi:           Number,
  category:      String,
  categoryColor: String,
  goal:          String,
  calories:      Number,
  water:         Number,
  activity:      String,
}, { timestamps: true });
schema.index({ user: 1, createdAt: -1 });
export default mongoose.model('AnalysisRecord', schema);