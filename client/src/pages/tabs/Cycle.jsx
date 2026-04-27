import { useRef, useEffect } from 'react';
import { useApp } from '../../store/AppContext';
import api from '../../api/client';

export default function Cycle() {
  const { health, healthDispatch, toast, ui, setLoading } = useApp();
  const loading = ui.loading.cycle;
  const result = health.cycleResult;

  const startRef    = useRef();
  const cycleLenRef = useRef();
  const durRef      = useRef();

  useEffect(() => {
    api.get('/cycle/history')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_LOAD_CYCLE_HISTORY', payload: data }))
      .catch(() => {});
  }, []);

  async function track() {
    const startDate = startRef.current.value;
    const cycleLen  = +cycleLenRef.current.value || 28;
    const periodDur = +durRef.current.value || 5;
    if (!startDate) return toast('Please select a start date', 'error');
    setLoading('cycle', true);
    try {
      const { data } = await api.post('/cycle', { startDate, cycleLen, periodDur });
      healthDispatch({ type: 'HEALTH_SET_CYCLE', payload: data });
      toast('Cycle tracked! ✅');
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to track cycle', 'error');
    } finally { setLoading('cycle', false); }
  }

  return (
    <div className="dash-section">
      <div className="section-hd">
        <h2>Cycle Tracker</h2>
        <p>Menstrual cycle tracking and period prediction</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '1.25rem', alignItems: 'start' }}>
        <div className="card">
          <div className="card-head">
            <span className="card-title">🌸 Track Cycle</span>
            <span className="card-badge badge-pink">Menstrual</span>
          </div>
          <div className="card-body">
            <div className="field-group">
              <label className="field-label">Last Period Start Date</label>
              <input ref={startRef} className="field-input" type="date" />
            </div>
            <div className="form-row">
              <div className="field-group">
                <label className="field-label">Cycle Length (days)</label>
                <input ref={cycleLenRef} className="field-input" type="number" defaultValue={28} min={21} max={45} />
              </div>
              <div className="field-group">
                <label className="field-label">Period Duration (days)</label>
                <input ref={durRef} className="field-input" type="number" defaultValue={5} min={2} max={10} />
              </div>
            </div>
            <button className="btn-primary" style={{ width: '100%', padding: '0.8rem' }} onClick={track} disabled={loading}>
              {loading ? 'Tracking…' : '🌸 Track My Cycle'}
            </button>
          </div>
        </div>

        <div>
          {result ? (
            <div className="card">
              <div className="card-head">
                <span className="card-title">📅 Cycle Predictions</span>
                <span className="card-badge badge-pink">{result.daysLeft} days to next</span>
              </div>
              <div className="card-body">
                <div className="res-stats" style={{ marginTop: 0 }}>
                  <div className="res-stat">
                    <div className="rs-val" style={{ color: 'var(--pink)' }}>{result.nextDate}</div>
                    <div className="rs-lbl">Next Period</div>
                  </div>
                  <div className="res-stat">
                    <div className="rs-val">{result.daysLeft}</div>
                    <div className="rs-lbl">Days Away</div>
                  </div>
                  <div className="res-stat">
                    <div className="rs-val">{result.cycleLen}</div>
                    <div className="rs-lbl">Cycle Length</div>
                  </div>
                </div>

                {result.calendarRows?.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-3)', fontWeight: 600, marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>3-Cycle Forecast</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {result.calendarRows.map((row, i) => (
                        <div key={i} style={{ background: 'var(--bg)', borderRadius: 'var(--r-lg)', padding: '0.75rem 1rem', border: '1px solid var(--border)', fontSize: 'var(--text-sm)' }}>
                          <div style={{ fontWeight: 700, color: 'var(--pink)', marginBottom: '0.35rem' }}>Cycle {row.cycle}</div>
                          <div style={{ color: 'var(--text-2)', fontSize: 'var(--text-xs)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem' }}>
                            <span>🩸 {row.pStart} — {row.pEnd}</span>
                            <span>🥚 Ovulation: {row.oDay}</span>
                            {row.fStart && <span style={{ gridColumn: '1/-1' }}>💚 Fertile: {row.fStart} — {row.fEnd}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="analyze-empty">
              <div className="e-icon">🌸</div>
              <p>Menstrual cycle tracking<br/>and period prediction</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}