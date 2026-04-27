import { useRef, useEffect } from 'react';
import { useApp } from '../../store/AppContext';
import api from '../../api/client';

export default function Predict() {
  const { health, healthDispatch, toast, ui, setLoading } = useApp();
  const loading = ui.loading.predict;
  const r = health.predictResult;

  const ageRef    = useRef(); const bmiRef     = useRef();
  const hbRef     = useRef(); const glucoseRef = useRef();
  const bpRef     = useRef(); const genderRef  = useRef();
  const smokeRef  = useRef();
  const hypRef    = useRef(); const heartRef   = useRef();

  useEffect(() => {
    api.get('/predict/history')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_LOAD_PREDICT_HISTORY', payload: data }))
      .catch(() => {});
  }, []);

  async function runPrediction() {
    const payload = {
      age:                +ageRef.current.value   || 30,
      bmi:                +bmiRef.current.value   || 22,
      HbA1c_level:        +hbRef.current.value    || 5.0,
      blood_glucose_level:+glucoseRef.current.value || 100,
      bp:                 +bpRef.current.value    || 120,
      gender:             genderRef.current.value,
      smoking_history:    smokeRef.current.value,
      hypertension:       hypRef.current.checked  ? 1 : 0,
      heart_disease:      heartRef.current.checked ? 1 : 0,
    };
    setLoading('predict', true);
    try {
      const { data } = await api.post('/predict', payload);
      healthDispatch({ type: 'HEALTH_SET_PREDICT', payload: data });
      toast('Risk assessment complete! 🔬');
    } catch (err) {
      toast(err.response?.data?.error || 'Prediction failed', 'error');
    } finally { setLoading('predict', false); }
  }

  const levelColor = { Normal: 'var(--green)', Moderate: 'var(--yellow)', 'High Risk': 'var(--red)' };

  return (
    <div className="dash-section">
      <div className="section-hd">
        <h2>Disease Risk Prediction</h2>
        <p>AI-powered diabetes &amp; hypertension risk assessment with ML scoring</p>
      </div>

      <div className="analyze-layout">
        <div className="card">
          <div className="card-head">
            <span className="card-title">🔬 Health Markers</span>
            <span className="card-badge badge-purple">Risk Scan</span>
          </div>
          <div className="card-body">
            <div className="form-row">
              <div className="field-group">
                <label className="field-label">Age</label>
                <input ref={ageRef} className="field-input" type="number" placeholder="30" min={1} max={120} />
              </div>
              <div className="field-group">
                <label className="field-label">BMI</label>
                <input ref={bmiRef} className="field-input" type="number" placeholder="22.5" step="0.1" />
              </div>
            </div>
            <div className="form-row">
              <div className="field-group">
                <label className="field-label">HbA1c Level (%)</label>
                <input ref={hbRef} className="field-input" type="number" placeholder="5.5" step="0.1" min={3} max={15} />
              </div>
              <div className="field-group">
                <label className="field-label">Blood Glucose (mg/dL)</label>
                <input ref={glucoseRef} className="field-input" type="number" placeholder="100" min={40} max={500} />
              </div>
            </div>
            <div className="form-row">
              <div className="field-group">
                <label className="field-label">Blood Pressure (systolic)</label>
                <input ref={bpRef} className="field-input" type="number" placeholder="120" min={60} max={250} />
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
              <label className="field-label">Smoking History</label>
              <select ref={smokeRef} className="select-input">
                <option value="never">Never</option>
                <option value="former">Former Smoker</option>
                <option value="current">Current Smoker</option>
                <option value="ever">Ever Smoked</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1rem' }}>
              <label className="checkbox-label">
                <input ref={hypRef} type="checkbox" />
                Hypertension
              </label>
              <label className="checkbox-label">
                <input ref={heartRef} type="checkbox" />
                Heart Disease
              </label>
            </div>
            <button className="btn-primary" style={{ width: '100%', padding: '0.85rem' }}
              onClick={runPrediction} disabled={loading}>
              {loading ? '⏳ Assessing…' : '🔬 Assess Risk'}
            </button>
          </div>
        </div>

        {r ? (
          <div className="card">
            <div className="card-head">
              <span className="card-title">📋 Risk Assessment</span>
              <span className="card-badge" style={{ background: (levelColor[r.level] || 'var(--primary)') + '22', color: levelColor[r.level] || 'var(--primary)' }}>
                {r.level}
              </span>
            </div>
            <div className="card-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                {(r.riskCards || []).map((rc, i) => (
                  <div key={i} className={`risk-card ${rc.cls}`}>
                    <div className="rc-val" style={{ color: rc.cls === 'rc-ok' ? 'var(--green)' : rc.cls === 'rc-warn' ? 'var(--yellow)' : 'var(--red)' }}>
                      {rc.val}
                    </div>
                    <div className="rc-name">{rc.name}</div>
                    <span className="rc-status" style={{
                      background: rc.cls === 'rc-ok' ? 'var(--green-bg)' : rc.cls === 'rc-warn' ? 'var(--yellow-bg)' : 'var(--red-bg)',
                      color: rc.cls === 'rc-ok' ? 'var(--green)' : rc.cls === 'rc-warn' ? 'var(--yellow)' : 'var(--red)',
                    }}>{rc.status}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {(r.predictions || []).map((p, i) => (
                  <div key={i} className={`pred-item ${p.type}`}>
                    <span className="pred-icon">{p.icon}</span>
                    <span>{p.msg}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="predict-empty">
            <div className="e-icon">🔬</div>
            <p style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: '0.35rem' }}>No risk data yet</p>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-3)' }}>Fill in your health markers and run a scan</p>
          </div>
        )}
      </div>
    </div>
  );
}