import { useRef, useEffect } from 'react';
import { useApp } from '../../store/AppContext';
import api from '../../api/client';
import {
  LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';

export default function Cycle() {
  const { health, healthDispatch, toast, ui, setLoading } = useApp();
  const loading = ui.loading?.cycle;
  const result  = health.cycleResult;
  const history = health.cycleHistory || [];

  const startRef    = useRef();
  const cycleLenRef = useRef();
  const durRef      = useRef();

  // Load cycle history on mount
  useEffect(() => {
    api.get('/cycle/history')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_LOAD_CYCLE_HISTORY', payload: data }))
      .catch(() => {});
  }, []);

  async function track() {
    const startDate = startRef.current?.value;
    const cycleLen  = +cycleLenRef.current?.value || 28;
    const periodDur = +durRef.current?.value || 5;
    if (!startDate) return toast('Please select a start date', 'error');
    if (cycleLen < 21 || cycleLen > 45) return toast('Cycle length must be 21–45 days', 'error');
    if (periodDur < 2 || periodDur > 10) return toast('Period duration must be 2–10 days', 'error');
    setLoading('cycle', true);
    try {
      const { data } = await api.post('/cycle', { startDate, cycleLen, periodDur });
      healthDispatch({ type: 'HEALTH_SET_CYCLE', payload: data });
      healthDispatch({ type: 'HEALTH_LOAD_CYCLE_HISTORY', payload: [data.record, ...history].slice(0, 12) });
      toast('Cycle tracked successfully! 🌸');
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to track cycle', 'error');
    } finally {
      setLoading('cycle', false);
    }
  }

  // Build chart data from history
  const chartData = [...history].reverse().map((r, i) => ({
    entry: `Cycle ${i + 1}`,
    cycleLen: r.cycleLen || r.cycleLength || 28,
    daysLeft: r.daysLeft,
  }));

  return (
    <div className="dash-section">
      <div className="section-hd">
        <h2>Cycle Tracker</h2>
        <p>Track your menstrual cycle, predict upcoming periods and fertility windows</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '1.25rem', alignItems: 'start' }}>

        {/* ── Input Card ── */}
        <div className="card">
          <div className="card-head">
            <span className="card-title">🌸 Track Cycle</span>
            <span className="card-badge badge-pink">Menstrual</span>
          </div>
          <div className="card-body">
            <div className="field-group">
              <label className="field-label">Last Period Start Date</label>
              <input
                ref={startRef}
                className="field-input"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
              />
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

            {/* Quick presets */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {[{ label: 'Short (21d)', val: 21 }, { label: 'Regular (28d)', val: 28 }, { label: 'Long (35d)', val: 35 }].map(p => (
                <button key={p.val} className="qbtn"
                  onClick={() => { if (cycleLenRef.current) cycleLenRef.current.value = p.val; }}>
                  {p.label}
                </button>
              ))}
            </div>

            <button
              className="btn-primary"
              style={{ width: '100%', padding: '0.8rem' }}
              onClick={track}
              disabled={loading}
            >
              {loading ? 'Tracking…' : '🌸 Track My Cycle'}
            </button>

            {/* Info tips */}
            <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--bg)', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', fontSize: 'var(--text-xs)', color: 'var(--text-3)', lineHeight: 1.6 }}>
              💡 Average cycle is 28 days (range: 21–35). Period duration is usually 3–7 days.
            </div>
          </div>
        </div>

        {/* ── Results Column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {result ? (
            <>
              {/* Next Period Card */}
              <div className="card">
                <div className="card-head">
                  <span className="card-title">📅 Upcoming Periods</span>
                  <span className="card-badge" style={{ background: 'rgba(236,72,153,0.15)', color: 'var(--pink)' }}>
                    {result.daysLeft} days away
                  </span>
                </div>
                <div className="card-body">
                  <div className="res-stats" style={{ marginTop: 0 }}>
                    <div className="res-stat">
                      <div className="rs-val" style={{ color: 'var(--pink)', fontSize: 'var(--text-base)' }}>{result.nextDate}</div>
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
                    <div className="res-stat">
                      <div className="rs-val">{result.periodDur}</div>
                      <div className="rs-lbl">Period Days</div>
                    </div>
                  </div>

                  {/* Days-until countdown bar */}
                  <div style={{ marginTop: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-3)', marginBottom: '0.35rem' }}>
                      <span>Today</span>
                      <span>Next period in {result.daysLeft} days</span>
                    </div>
                    <div className="progress-bar" style={{ height: 8 }}>
                      <div className="progress-fill" style={{
                        width: `${Math.max(5, 100 - (result.daysLeft / (result.cycleLen || 28)) * 100)}%`,
                        background: 'linear-gradient(90deg, var(--pink), #f9a8d4)',
                      }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3-Cycle Forecast */}
              {result.calendarRows?.length > 0 && (
                <div className="card">
                  <div className="card-head">
                    <span className="card-title">🗓 3-Cycle Forecast</span>
                    <span className="card-badge badge-pink">Predicted</span>
                  </div>
                  <div className="card-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {result.calendarRows.map((row) => (
                        <div key={row.cycle} style={{
                          background: 'var(--bg)', borderRadius: 'var(--r-lg)',
                          padding: '0.85rem 1rem', border: '1px solid var(--border)',
                        }}>
                          <div style={{ fontWeight: 700, color: 'var(--pink)', marginBottom: '0.5rem', fontSize: 'var(--text-sm)' }}>
                            Cycle {row.cycle}
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', fontSize: 'var(--text-xs)', color: 'var(--text-2)' }}>
                            <div>🩸 <strong>Period:</strong> {row.pStart} — {row.pEnd}</div>
                            <div>🥚 <strong>Ovulation:</strong> {row.oDay}</div>
                            {row.fStart && (
                              <div style={{ gridColumn: '1 / -1' }}>
                                💚 <strong>Fertile window:</strong> {row.fStart} — {row.fEnd}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Legend */}
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.85rem', flexWrap: 'wrap', fontSize: 'var(--text-xs)', color: 'var(--text-3)' }}>
                      <span>🩸 Period days</span>
                      <span>🥚 Ovulation day</span>
                      <span>💚 Fertile window</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="analyze-empty">
              <div className="e-icon">🌸</div>
              <p style={{ marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-2)' }}>
                Track your first cycle
              </p>
              <p style={{ fontSize: 'var(--text-xs)' }}>
                Enter your last period start date to predict upcoming cycles, ovulation, and fertile windows.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Cycle Length History Chart ── */}
      {chartData.length > 1 && (
        <div className="card" style={{ marginTop: '1.25rem' }}>
          <div className="card-head">
            <span className="card-title">📈 Cycle Length Trend</span>
            <span className="card-badge badge-pink">Last {chartData.length} entries</span>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="entry" tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                <YAxis domain={[21, 35]} tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                <Tooltip
                  formatter={(v) => [`${v} days`, 'Cycle Length']}
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }}
                />
                <ReferenceLine y={28} stroke="rgba(236,72,153,0.35)" strokeDasharray="4 4" label={{ value: 'Avg 28d', fontSize: 10, fill: 'var(--text-3)' }} />
                <Line
                  type="monotone" dataKey="cycleLen"
                  stroke="var(--pink)" strokeWidth={2.5}
                  dot={{ fill: 'var(--pink)', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── Past Cycle Records ── */}
      {history.length > 0 && (
        <div className="card" style={{ marginTop: '1.25rem' }}>
          <div className="card-head">
            <span className="card-title">📋 Cycle History</span>
            <span className="card-badge badge-pink">{history.length} records</span>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 240, overflowY: 'auto' }}>
              {history.map((r, i) => (
                <div key={i} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '0.6rem 0.85rem', background: 'var(--bg)',
                  borderRadius: 'var(--r-lg)', fontSize: 'var(--text-sm)',
                  border: '1px solid var(--border)',
                }}>
                  <div>
                    <span style={{ fontWeight: 600, color: 'var(--text-1)' }}>Started: </span>
                    <span style={{ color: 'var(--text-2)' }}>{r.startDate}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-3)', fontSize: 'var(--text-xs)' }}>{r.cycleLen}d cycle</span>
                    <span className="card-badge" style={{ background: 'rgba(236,72,153,0.12)', color: 'var(--pink)' }}>
                      Next: {r.nextDate}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}