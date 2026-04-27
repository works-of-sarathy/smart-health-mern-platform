import { useEffect } from 'react';
import { useApp } from '../../store/AppContext';
import api from '../../api/client';
import StatCard from '../../components/ui/StatCard';
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Overview() {
  const { health, healthDispatch, setTab } = useApp();
  const r = health.analyzeResult;
  const today = health.today;

  useEffect(() => {
    api.get('/daily/today')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_SET_TODAY', payload: data }))
      .catch(() => {});
    api.get('/analyze/history')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_LOAD_HISTORY', payload: data }))
      .catch(() => {});
  }, []);

  const totalKcal = (today.food || []).reduce((s, f) => s + (f.kcal || 0), 0);

  const bmiHistory = (health.analysisHistory || [])
    .slice(0, 7).reverse()
    .map(rec => ({ date: new Date(rec.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }), bmi: rec.bmi }));

  return (
    <div className="dash-section">
      <div className="section-hd">
        <h2>Overview</h2>
        <p>Your health summary at a glance</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard icon="💧" label="Water Today"   value={`${today.water}/8`}            color="var(--cyan)"   sub="glasses" />
        <StatCard icon="😴" label="Sleep"          value={`${today.sleepHrs}h`}           color="var(--purple)" />
        <StatCard icon="🏋️" label="Workout"        value={`${today.workoutMins}min`}      color="var(--green)"  />
        <StatCard icon="🍽️" label="Calories"       value={`${totalKcal} kcal`}            color="var(--yellow)" />
        <StatCard icon="📊" label="BMI"            value={r ? r.bmi : '—'}               color={r ? r.category?.color : 'var(--text-3)'} />
        <StatCard icon="👟" label="Steps"          value={today.steps || '—'}             color="var(--primary)" />
      </div>

      {!r && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🥗</div>
          <div style={{ fontWeight: 700, color: 'var(--text-1)', marginBottom: '0.4rem', fontSize: 'var(--text-lg)' }}>Run an analysis to see your vitals</div>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-3)', marginBottom: '1rem' }}>Get BMI, daily calorie target, and a personalised diet plan.</p>
          <button className="btn-primary" onClick={() => setTab('analyze')}>Go to Analysis →</button>
        </div>
      )}

      {r && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-head">
            <span className="card-title">📈 Latest BMI Analysis</span>
            <span className="card-badge" style={{ background: r.category.color + '22', color: r.category.color }}>{r.category.label}</span>
          </div>
          <div className="card-body">
            <div className="res-stats">
              <div className="res-stat"><div className="rs-val" style={{ color: r.category.color }}>{r.bmi}</div><div className="rs-lbl">BMI Score</div></div>
              <div className="res-stat"><div className="rs-val">⚡ {r.calories} kcal</div><div className="rs-lbl">Daily Target</div></div>
              <div className="res-stat"><div className="rs-val">💧 {r.water} L</div><div className="rs-lbl">Water Goal</div></div>
            </div>
          </div>
        </div>
      )}

      {bmiHistory.length > 1 && (
        <div className="card">
          <div className="card-head">
            <span className="card-title">📊 BMI Trend</span>
            <span className="card-badge badge-blue">Last 7 records</span>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={bmiHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-3)' }} domain={['auto','auto']} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Line type="monotone" dataKey="bmi" stroke="var(--primary)" strokeWidth={2.5} dot={{ fill: 'var(--primary)', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}