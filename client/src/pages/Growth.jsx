import { useEffect, useRef } from 'react';
import { useApp } from '../../store/AppContext';
import api from '../../api/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// WHO reference medians (simplified — boy averages)
const WHO_HEIGHT = { 2:87, 3:96, 4:103, 5:110, 6:116, 7:122, 8:128, 9:133, 10:138, 11:143, 12:149, 13:156, 14:163, 15:170, 16:174, 17:176, 18:177 };
const WHO_WEIGHT = { 2:12.5, 3:14.5, 4:16.5, 5:18.5, 6:20.5, 7:22.5, 8:25, 9:28, 10:32, 11:36, 12:40, 13:45, 14:50, 15:56, 16:60, 17:63, 18:65 };

export default function Growth() {
  const { health, healthDispatch, toast, ui, setLoading } = useApp();
  const loading = ui.loading.growth;
  const records = health.growthLog || [];

  const nameRef   = useRef(); const genderRef = useRef();
  const ageRef    = useRef(); const heightRef = useRef();
  const weightRef = useRef();

  useEffect(() => {
    api.get('/growth')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_LOAD_GROWTH', payload: data }))
      .catch(() => {});
  }, []);

  async function logGrowth() {
    const age    = +ageRef.current.value;
    const height = +heightRef.current.value;
    const weight = +weightRef.current.value;
    if (!age || !height || !weight) return toast('All fields required', 'error');
    setLoading('growth', true);
    try {
      const { data } = await api.post('/growth', {
        name:   nameRef.current.value   || 'Child',
        gender: genderRef.current.value || 'male',
        age, height, weight,
      });
      healthDispatch({ type: 'HEALTH_ADD_GROWTH', payload: data });
      toast('Growth record saved! 📏');
      [nameRef, ageRef, heightRef, weightRef].forEach(r => { if (r.current) r.current.value = ''; });
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to save record', 'error');
    } finally { setLoading('growth', false); }
  }

  async function deleteRecord(id) {
    try {
      await api.delete(`/growth/${id}`);
      healthDispatch({ type: 'HEALTH_DELETE_GROWTH', payload: id });
      toast('Record deleted');
    } catch { toast('Delete failed', 'error'); }
  }

  const chartData = [...records].reverse().map(r => ({
    age:    r.age,
    Height: r.height,
    Weight: r.weight,
    WHO_H:  WHO_HEIGHT[r.age] || null,
    WHO_W:  WHO_WEIGHT[r.age] || null,
  }));

  return (
    <div className="dash-section">
      <div className="section-hd">
        <h2>Child Growth Monitor</h2>
        <p>Track height &amp; weight with WHO reference comparisons</p>
      </div>

      <div className="analyze-layout">
        <div className="card">
          <div className="card-head">
            <span className="card-title">📏 Log Measurement</span>
            <span className="card-badge badge-cyan">Ages 1–18</span>
          </div>
          <div className="card-body">
            <div className="form-row">
              <div className="field-group">
                <label className="field-label">Child's Name</label>
                <input ref={nameRef} className="field-input" placeholder="e.g. Arjun" />
              </div>
              <div className="field-group">
                <label className="field-label">Gender</label>
                <select ref={genderRef} className="select-input">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="field-group">
                <label className="field-label">Age (years)</label>
                <input ref={ageRef} className="field-input" type="number" placeholder="e.g. 8" min={1} max={18} />
              </div>
              <div className="field-group">
                <label className="field-label">Height (cm)</label>
                <input ref={heightRef} className="field-input" type="number" placeholder="e.g. 130" />
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">Weight (kg)</label>
              <input ref={weightRef} className="field-input" type="number" placeholder="e.g. 28" />
            </div>
            <button className="btn-primary" style={{ width: '100%', padding: '0.85rem' }}
              onClick={logGrowth} disabled={loading}>
              {loading ? 'Saving…' : '📏 Log Measurement'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {records.length === 0 ? (
            <div className="analyze-empty">
              <div className="e-icon">📏</div>
              <p>No growth records yet.<br/>Log the first measurement!</p>
            </div>
          ) : (
            <>
              {/* Recent records */}
              <div className="card">
                <div className="card-head">
                  <span className="card-title">📋 Records</span>
                  <span className="card-badge badge-cyan">{records.length} entries</span>
                </div>
                <div style={{ maxHeight: 250, overflowY: 'auto' }}>
                  {records.map(r => {
                    const wh = WHO_HEIGHT[r.age] || 0;
                    const ww = WHO_WEIGHT[r.age] || 0;
                    const hDiff = wh ? +(r.height - wh).toFixed(1) : null;
                    const wDiff = ww ? +(r.weight - ww).toFixed(1) : null;
                    return (
                      <div key={r._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--text-1)' }}>{r.name} · Age {r.age}</div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-3)' }}>
                            📏 {r.height}cm {hDiff !== null && <span style={{ color: hDiff >= 0 ? 'var(--green)' : 'var(--red)' }}>({hDiff >= 0 ? '+' : ''}{hDiff} vs WHO)</span>}
                            &nbsp;&nbsp;
                            ⚖️ {r.weight}kg {wDiff !== null && <span style={{ color: wDiff >= 0 ? 'var(--green)' : 'var(--yellow)' }}>({wDiff >= 0 ? '+' : ''}{wDiff} vs WHO)</span>}
                          </div>
                        </div>
                        <button className="btn-danger" style={{ padding: '0.3rem 0.65rem', fontSize: 'var(--text-xs)' }}
                          onClick={() => deleteRecord(r._id)}>✕</button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Growth chart */}
              {chartData.length > 1 && (
                <div className="card">
                  <div className="card-head">
                    <span className="card-title">📈 Growth vs WHO</span>
                  </div>
                  <div className="card-body">
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="age" label={{ value: 'Age (yrs)', position: 'bottom', fontSize: 11 }} tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                        <YAxis tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                        <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Line type="monotone" dataKey="Height" stroke="var(--cyan)"   strokeWidth={2} dot={{ r: 3 }} />
                        <Line type="monotone" dataKey="WHO_H"  stroke="var(--cyan)"   strokeWidth={1} strokeDasharray="5 5" dot={false} />
                        <Line type="monotone" dataKey="Weight" stroke="var(--yellow)" strokeWidth={2} dot={{ r: 3 }} />
                        <Line type="monotone" dataKey="WHO_W"  stroke="var(--yellow)" strokeWidth={1} strokeDasharray="5 5" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}