import { useRef } from 'react';
import { useApp } from '../../store/AppContext';
import api from '../../api/client';
import { getDietPlan } from '../../../../server/utils/healthCalc'; // frontend copy

const DIET_PLANS = {
  'Weight Loss':  'Focus on a caloric deficit of 400–500 kcal/day. Prioritise lean protein, high-fibre vegetables, and complex carbs. Avoid refined sugars.',
  'Weight Gain':  'Aim for a caloric surplus of 300–500 kcal/day. Include calorie-dense whole foods: nuts, avocados, whole grains, dairy.',
  'Maintenance':  'Balanced macros: 45–55% carbs, 25–30% protein, 20–30% healthy fats. Prioritise whole foods and consistent meal timing.',
  'Muscle Gain':  'High protein intake: 1.6–2.2 g per kg body weight. Pair with progressive resistance training.',
};

export default function Analyze() {
  const { health, healthDispatch, toast, ui, setLoading } = useApp();
  const loading = ui.loading.analyze;
  const r = health.analyzeResult;

  const weightRef   = useRef(); const heightRef = useRef();
  const ageRef      = useRef(); const genderRef = useRef();
  const goalRef     = useRef(); const activityRef = useRef();

  async function runAnalysis() {
    const weight = +weightRef.current.value;
    const height = +heightRef.current.value;
    if (!weight || !height || weight < 10 || height < 50)
      return toast('Enter valid weight (10+ kg) and height (50+ cm)', 'error');
    setLoading('analyze', true);
    try {
      const { data } = await api.post('/analyze', {
        weight, height,
        age:      +ageRef.current.value      || 25,
        gender:   genderRef.current.value    || 'male',
        goal:     goalRef.current.value      || 'Maintenance',
        activity: activityRef.current.value  || 'moderate',
      });
      healthDispatch({ type: 'HEALTH_SET_ANALYZE', payload: { result: data, record: data.record } });
      toast('Analysis complete! ✅');
    } catch (err) {
      toast(err.response?.data?.error || 'Analysis failed', 'error');
    } finally { setLoading('analyze', false); }
  }

  const bmiPct = r ? Math.min(Math.max(((r.bmi - 10) / 30) * 100, 0), 100) : 0;
  const catColor = r?.category?.color || 'var(--primary)';

  return (
    <div className="dash-section">
      <div className="section-hd">
        <h2>Health Analysis</h2>
        <p>BMI, calorie targets, water goals &amp; personalized diet plans</p>
      </div>

      <div className="analyze-layout">
        {/* Input form */}
        <div className="card">
          <div className="card-head">
            <span className="card-title">📋 Your Metrics</span>
            <span className="card-badge badge-blue">Analysis</span>
          </div>
          <div className="card-body">
            <div className="form-row">
              <div className="field-group">
                <label className="field-label">Weight (kg)</label>
                <input ref={weightRef} className="field-input" type="number" placeholder="e.g. 70" min={10} max={300} />
              </div>
              <div className="field-group">
                <label className="field-label">Height (cm)</label>
                <input ref={heightRef} className="field-input" type="number" placeholder="e.g. 175" min={50} max={250} />
              </div>
            </div>
            <div className="form-row">
              <div className="field-group">
                <label className="field-label">Age</label>
                <input ref={ageRef} className="field-input" type="number" placeholder="e.g. 25" min={1} max={120} />
              </div>
              <div className="field-group">
                <label className="field-label">Gender</label>
                <select ref={genderRef} className="select-input">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">Health Goal</label>
              <select ref={goalRef} className="select-input">
                <option value="Maintenance">Maintenance</option>
                <option value="Weight Loss">Weight Loss</option>
                <option value="Weight Gain">Weight Gain</option>
                <option value="Muscle Gain">Muscle Gain</option>
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">Activity Level</label>
              <select ref={activityRef} className="select-input">
                <option value="sedentary">Sedentary (desk job, no exercise)</option>
                <option value="light">Light (1–3 days/week)</option>
                <option value="moderate">Moderate (3–5 days/week)</option>
                <option value="active">Active (6–7 days/week)</option>
                <option value="veryactive">Very Active (athlete)</option>
              </select>
            </div>
            <button className="btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}
              onClick={runAnalysis} disabled={loading}>
              {loading ? '⏳ Analyzing…' : '⚡ Analyze Now'}
            </button>
          </div>
        </div>

        {/* Result panel */}
        {r ? (
          <div className="card">
            <div className="card-head">
              <span className="card-title">📊 Your Results</span>
              <span className="card-badge" style={{ background: catColor + '22', color: catColor }}>{r.category.label}</span>
            </div>
            <div className="card-body">
              <div className="bmi-display">
                <div className="bmi-number" style={{ color: catColor }}>{r.bmi}</div>
                <div className="bmi-label">Body Mass Index</div>
                <div className="bmi-scale">
                  <span>10</span><span>18.5</span><span>25</span><span>30</span><span>40</span>
                  <div className="bmi-pointer" style={{ left: `${bmiPct}%` }} />
                </div>
              </div>

              <div className="res-stats">
                <div className="res-stat">
                  <div className="rs-val">⚡ {r.calories}</div>
                  <div className="rs-lbl">Daily Calories (kcal)</div>
                </div>
                <div className="res-stat">
                  <div className="rs-val">💧 {r.water} L</div>
                  <div className="rs-lbl">Water Intake Goal</div>
                </div>
              </div>

              <div style={{ marginTop: '1rem' }}>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                  🥗 Diet Recommendation
                </div>
                <div className="diet-text">
                  {DIET_PLANS[r.record?.goal] || DIET_PLANS['Maintenance']}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="analyze-empty">
            <div className="e-icon">📊</div>
            <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: '0.35rem' }}>No analysis yet</p>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-3)' }}>Enter your metrics and click Analyze</p>
          </div>
        )}
      </div>
    </div>
  );
}