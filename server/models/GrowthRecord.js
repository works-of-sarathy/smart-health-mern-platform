import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:   { type: String, default: 'Child' },
  gender: String,
  age:    { type: Number, min: 1, max: 18 },
  height: { type: Number, min: 40 },
  weight: { type: Number, min: 5 },
}, { timestamps: true });
schema.index({ user: 1, createdAt: -1 });
export default mongoose.model('GrowthRecord', schema);