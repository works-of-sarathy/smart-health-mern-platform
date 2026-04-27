export const evaluateRisk = ({ blood_glucose_level, HbA1c_level, bp, hypertension, mlResult }) => {
  let riskScore = 0;
  const preds = [];

  const sugar  = blood_glucose_level;
  const hb     = HbA1c_level;
  const bpVal  = bp || (hypertension ? 145 : 115);

  // Blood glucose
  if (sugar > 125)     { preds.push({ msg: 'High diabetes risk — blood glucose above 125 mg/dL', type: 'bad',  icon: '🩸' }); riskScore += 2; }
  else if (sugar < 70) { preds.push({ msg: 'Low blood sugar — below 70 mg/dL',                   type: 'warn', icon: '⚠️' }); riskScore += 1; }
  else                 { preds.push({ msg: 'Blood glucose within normal range (70–125 mg/dL)',    type: 'ok',   icon: '✅' }); }

  // HbA1c
  if (hb >= 6.5)       { preds.push({ msg: 'HbA1c indicates diabetes risk (≥ 6.5%)',             type: 'bad',  icon: '💉' }); riskScore += 2; }
  else if (hb >= 5.7)  { preds.push({ msg: 'HbA1c in prediabetes range (5.7–6.4%)',              type: 'warn', icon: '⚠️' }); riskScore += 1; }
  else                 { preds.push({ msg: 'HbA1c normal — no diabetes risk (< 5.7%)',            type: 'ok',   icon: '✅' }); }

  // Blood pressure
  if (bpVal > 140)     { preds.push({ msg: 'High blood pressure — systolic above 140 mmHg',      type: 'bad',  icon: '🫀' }); riskScore += 2; }
  else if (bpVal < 90) { preds.push({ msg: 'Low blood pressure — below 90 mmHg',                 type: 'warn', icon: '⚠️' }); riskScore += 1; }
  else                 { preds.push({ msg: 'Blood pressure in normal range (90–140 mmHg)',        type: 'ok',   icon: '✅' }); }

  // ML prediction card
  const mlProb = ((mlResult?.risk_probability || 0.01) * 100).toFixed(1);
  preds.push({
    msg:  mlResult?.prediction === 1
      ? `ML Model: Elevated diabetes risk detected (${mlProb}% probability)`
      : `ML Model: Low diabetes risk (${mlProb}% probability)`,
    type: mlResult?.prediction === 1 ? 'bad' : 'ok', icon: '🤖',
  });

  const sCls = sugar > 125 ? 'rc-bad' : sugar < 70 ? 'rc-warn' : 'rc-ok';
  const hCls = hb >= 6.5   ? 'rc-bad' : hb >= 5.7  ? 'rc-warn' : 'rc-ok';
  const bCls = bpVal > 140  ? 'rc-bad' : bpVal < 90 ? 'rc-warn' : 'rc-ok';
  const overallCls = riskScore === 0 ? 'rc-ok' : riskScore <= 2 ? 'rc-warn' : 'rc-bad';
  const level = riskScore === 0 ? 'Normal' : riskScore <= 2 ? 'Moderate' : 'High Risk';

  const riskCards = [
    { val: sugar,  name: 'Blood Glucose',  status: sugar > 125 ? 'High' : sugar < 70 ? 'Low' : 'Normal', cls: sCls },
    { val: hb,     name: 'HbA1c Level',    status: hb >= 6.5 ? 'High' : hb >= 5.7 ? 'Pre' : 'Normal',    cls: hCls },
    { val: bpVal,  name: 'Blood Pressure', status: bpVal > 140 ? 'High' : bpVal < 90 ? 'Low' : 'Normal',  cls: bCls },
    { val: riskScore === 0 ? '✓' : '!', name: 'ML Risk Score', status: `${mlProb}%`, cls: overallCls },
  ];

  return { preds, riskCards, level, riskScore, bpVal };
};