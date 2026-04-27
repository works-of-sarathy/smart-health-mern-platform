import axios from 'axios';
import PredictRecord from '../models/PredictRecord.js';
import { evaluateRisk } from '../utils/riskEngine.js';

export const predict = async (req, res, next) => {
  try {
    const { age, gender, bmi, hypertension, heart_disease, HbA1c_level, blood_glucose_level, smoking_history, bp } = req.body;

    // Try ML service, fallback gracefully
    let mlResult = { prediction: 0, risk_probability: 0.01 };
    try {
      const r = await axios.post(process.env.ML_SERVICE_URL + '/predict', {
        age, gender, bmi, hypertension, heart_disease, HbA1c_level, blood_glucose_level, smoking_history,
      }, { timeout: 5000 });
      mlResult = r.data;
    } catch { console.warn('⚠️  ML service unreachable — using rule-based fallback'); }

    const { preds, riskCards, level, riskScore, bpVal } = evaluateRisk({
      blood_glucose_level, HbA1c_level, bp, hypertension, mlResult,
    });

    const record = await PredictRecord.create({
      user: req.user._id, age, gender, bmi, hypertension, heart_disease,
      HbA1c_level, blood_glucose_level, smoking_history, bp: bpVal,
      prediction: mlResult.prediction, risk_probability: mlResult.risk_probability,
      riskLevel: level, riskScore, riskCards, predictions: preds,
    });

    res.status(201).json({ record, riskCards, predictions: preds, level, riskScore, mlPrediction: mlResult });
  } catch (err) { next(err); }
};

export const getPredictHistory = async (req, res, next) => {
  try {
    const records = await PredictRecord.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json(records);
  } catch (err) { next(err); }
};