import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true },
  type:        { type: String, enum: ['water','sleep','workout','weight','steps','custom'], default: 'custom' },
  target:      Number,
  unit:        String,
  deadline:    String,
  completed:   { type: Boolean, default: false },
  completedAt: Date,
}, { timestamps: true });
schema.index({ user: 1, createdAt: -1 });
export default mongoose.model('Goal', schema);