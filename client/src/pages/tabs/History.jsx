import { useEffect, useState } from 'react';
import { useApp } from '../../store/AppContext';
import api from '../../api/client';
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

export default function History() {
  const { health, healthDispatch, toast } = useApp();
  const [tab, setTab] = useState('analysis');
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    api.get('/analyze/history')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_LOAD_HISTORY', payload: data }))
      .catch(() => {});
    api.get('/predict/history')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_LOAD_PREDICT_HISTORY', payload: data }))
      .catch(() => {});
    api.get('/cycle/history')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_LOAD_CYCLE_HISTORY', payload: data }))
      .catch(() => {});
  }, []);

  const clearHistory = async () => {
    if (!window.confirm('Clear all analysis history?')) return;
    setClearing(true);
    try {
      await api.delete('/history/analysis');
      healthDispatch({ type: 'HEALTH_LOAD_HISTORY', payload: [] });
      toast('History cleared');
    } catch { toast('Clear failed', 'error'); }
    finally { setClearing(false); }
  };

  const analysisRecords  = health.analysisHistory  || [];
  const predictRecords   = health.predictHistory   || [];
  const cycleRecords     = health.cycleHistory     || [];

  const bmiChart = [...analysisRecords].reverse().slice(0, 14).map(r => ({
    date: new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    BMI: r.bmi, Calories: r.calories,
  }));

  const TABS = [
    { id: 'analysis', label: '📊 Analysis', count: analysisRecords.length },
    { id: 'predict',  label: '🔬 Risk',     count: predictRecords.length  },
    { id: 'cycle',    label: '🌸 Cycle',    count: cycleRecords.length    },
  ];

  return (
    <div className="dash-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div className="section-hd" style={{ marginBottom: 0 }}>
          <h2>History</h2>
          <p>All your health records and trends</p>
        </div>
        <button className="btn-danger" onClick={clearHistory} disabled={clearing} style={{ fontSize: 'var(--text-xs)' }}>
          {clearing ? 'Clearing…' : '🗑 Clear Analysis History'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {TABS.map(t => (
          <button key={t.id} className={`qbtn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label} {t.count > 0 && <span style={{ marginLeft: 4, opacity: 0.7 }}>({t.count})</span>}
          </button>
        ))}
      </div>

      {tab === 'analysis' && (
        <>
          {bmiChart.length > 1 && (
            <div className="card" style={{ marginBottom: '1.25rem' }}>
              <div className="card-head">
                <span className="card-title">📈 BMI & Calorie Trend</span>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={bmiChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                    <YAxis yAxisId="bmi" tick={{ fontSize: 11, fill: 'var(--text-3)' }} domain={['auto','auto']} />
                    <YAxis yAxisId="cal" orientation="right" tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                    <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line yAxisId="bmi" type="monotone" dataKey="BMI"      stroke="var(--primary)" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line yAxisId="cal" type="monotone" dataKey="Calories" stroke="var(--yellow)"  strokeWidth={2}   dot={{ r: 3 }} strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
          <div className="card">
            <div className="card-head">
              <span className="card-title">📋 Analysis Records</span>
              <span className="card-badge badge-blue">{analysisRecords.length} total</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Date','Weight','Height','BMI','Category','Calories','Water'].map(h => (
                      <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {analysisRecords.length === 0 ? (
                    <tr><td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-3)' }}>No analysis records yet</td></tr>
                  ) : analysisRecords.map((r, i) => (
                    <tr key={r._id || i} style={{ borderBottom: '1px solid var(--border)', transition: 'background var(--t-fast)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--card-2)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-3)' }}>{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{r.weight} kg</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{r.height} cm</td>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: r.categoryColor || 'var(--primary)' }}>{r.bmi}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span className="card-badge" style={{ background: (r.categoryColor || '#3b82f6') + '22', color: r.categoryColor || '#60a5fa' }}>{r.category}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>{r.calories} kcal</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{r.water} L</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === 'predict' && (
        <div className="card">
          <div className="card-head">
            <span className="card-title">🔬 Risk Assessment Records</span>
            <span className="card-badge badge-purple">{predictRecords.length} total</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Date','Age','BMI','HbA1c','Glucose','BP','Risk Level'].map(h => (
                    <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {predictRecords.length === 0 ? (
                  <tr><td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-3)' }}>No risk records yet</td></tr>
                ) : predictRecords.map((r, i) => {
                  const col = { Normal: 'var(--green)', Moderate: 'var(--yellow)', 'High Risk': 'var(--red)' }[r.riskLevel] || 'var(--text-2)';
                  return (
                    <tr key={r._id || i} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-3)' }}>{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{r.age}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{r.bmi}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{r.HbA1c_level}%</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{r.blood_glucose_level}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{r.bp}</td>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: col }}>{r.riskLevel}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'cycle' && (
        <div className="card">
          <div className="card-head">
            <span className="card-title">🌸 Cycle Records</span>
            <span className="card-badge badge-pink">{cycleRecords.length} tracked</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem' }}>
            {cycleRecords.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-3)', padding: '2rem' }}>No cycle records yet</p>
            ) : cycleRecords.map((r, i) => (
              <div key={r._id || i} style={{ display: 'flex', gap: '1.5rem', padding: '0.75rem 1rem', background: 'var(--bg)', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', fontSize: 'var(--text-sm)' }}>
                <span style={{ color: 'var(--text-3)', minWidth: 80 }}>{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
                <span>📅 Next: <strong style={{ color: 'var(--pink)' }}>{r.nextDate}</strong></span>
                <span>⏰ {r.daysLeft} days</span>
                <span>🔄 {r.cycleLen}d cycle</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}