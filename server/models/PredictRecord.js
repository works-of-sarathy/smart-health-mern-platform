import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user:               { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  age: Number, gender: String, bmi: Number,
  hypertension: Number, heart_disease: Number,
  HbA1c_level: Number, blood_glucose_level: Number,
  smoking_history: String, bp: Number,
  prediction: Number, risk_probability: Number,
  riskLevel: String, riskScore: Number,
  riskCards:   { type: mongoose.Schema.Types.Mixed },
  predictions: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });
schema.index({ user: 1, createdAt: -1 });
export default mongoose.model('PredictRecord', schema);