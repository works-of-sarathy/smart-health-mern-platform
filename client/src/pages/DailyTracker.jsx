import { useState, useEffect } from 'react';
import { useApp } from '../../store/AppContext';
import api from '../../api/client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MOODS = ['😊 great', '🙂 good', '😐 okay', '😞 bad', '😣 terrible'];

export default function DailyTracker() {
  const { health, healthDispatch, toast, setLoading } = useApp();
  const today = health.today;
  const [saving, setSaving] = useState({});
  const [foodName, setFoodName] = useState('');
  const [foodKcal, setFoodKcal] = useState('');
  const [weeklyData, setWeeklyData] = useState([]);

  useEffect(() => {
    api.get('/daily/today')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_SET_TODAY', payload: data }))
      .catch(() => {});
    api.get('/daily/weekly')
      .then(({ data }) => setWeeklyData(data))
      .catch(() => {});
  }, []);

  const updateField = async (field, value) => {
    setSaving(s => ({ ...s, [field]: true }));
    try {
      const { data } = await api.patch('/daily/today', { [field]: value });
      healthDispatch({ type: 'HEALTH_SET_TODAY', payload: data });
    } catch { toast('Save failed', 'error'); }
    finally { setSaving(s => ({ ...s, [field]: false })); }
  };

  const addFood = async () => {
    if (!foodName || !foodKcal) return;
    const newFood = { name: foodName, kcal: +foodKcal, id: Date.now() };
    const updated = [...(today.food || []), newFood];
    await updateField('food', updated);
    setFoodName(''); setFoodKcal('');
  };

  const totalKcal = (today.food || []).reduce((s, f) => s + (f.kcal || 0), 0);
  const calPct = Math.min((totalKcal / (today.calGoal || 2000)) * 100, 100);

  const trackers = [
    { field: 'water',       icon: '💧', label: 'Water Glasses', max: 12, step: 1,   color: 'var(--cyan)',   unit: 'glasses' },
    { field: 'sleepHrs',    icon: '😴', label: 'Sleep Hours',   max: 12, step: 0.5, color: 'var(--purple)', unit: 'hrs' },
    { field: 'workoutMins', icon: '🏋️', label: 'Workout',       max: 120,step: 5,   color: 'var(--green)',  unit: 'min' },
    { field: 'steps',       icon: '👟', label: 'Steps',         max: 20000, step: 500, color: 'var(--primary)', unit: 'steps' },
  ];

  return (
    <div className="dash-section">
      <div className="section-hd">
        <h2>Daily Tracker</h2>
        <p>Log your hydration, sleep, workout, meals and mood for today</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {trackers.map(t => (
          <div key={t.field} className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>{t.icon}</span>
                <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{t.label}</span>
              </div>
              <span style={{ fontWeight: 800, fontSize: 'var(--text-xl)', color: t.color, fontVariantNumeric: 'tabular-nums' }}>
                {today[t.field] || 0}
              </span>
            </div>
            <div className="progress-bar" style={{ marginBottom: '0.75rem' }}>
              <div className="progress-fill" style={{ width: `${Math.min(((today[t.field] || 0) / t.max) * 100, 100)}%`, background: t.color }} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn-ghost" style={{ flex: 1, padding: '0.45rem', fontSize: 'var(--text-sm)' }}
                onClick={() => updateField(t.field, Math.max(0, (today[t.field] || 0) - t.step))}>
                −
              </button>
              <button className="btn-primary" style={{ flex: 1, padding: '0.45rem', fontSize: 'var(--text-sm)' }}
                disabled={saving[t.field]}
                onClick={() => updateField(t.field, (today[t.field] || 0) + t.step)}>
                +{t.step} {t.unit}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {/* Calorie tracker */}
        <div className="card">
          <div className="card-head">
            <span className="card-title">🍽️ Meals & Calories</span>
            <span className="card-badge badge-yellow">{totalKcal} / {today.calGoal} kcal</span>
          </div>
          <div className="card-body">
            <div className="progress-bar" style={{ marginBottom: '1rem', height: 8 }}>
              <div className="progress-fill" style={{ width: `${calPct}%`, background: calPct > 100 ? 'var(--red)' : 'var(--yellow)' }} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <input className="field-input" style={{ flex: 2 }} placeholder="Food name" value={foodName} onChange={e => setFoodName(e.target.value)} />
              <input className="field-input" style={{ flex: 1 }} type="number" placeholder="kcal" value={foodKcal} onChange={e => setFoodKcal(e.target.value)} />
              <button className="btn-primary" style={{ padding: '0.65rem 1rem' }} onClick={addFood}>+</button>
            </div>
            <div style={{ maxHeight: 180, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {(today.food || []).map((f, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'var(--bg)', borderRadius: 'var(--r-md)', fontSize: 'var(--text-sm)' }}>
                  <span>{f.name}</span>
                  <span style={{ color: 'var(--yellow)', fontWeight: 600 }}>{f.kcal} kcal</span>
                </div>
              ))}
              {(!today.food || today.food.length === 0) && (
                <p style={{ color: 'var(--text-3)', fontSize: 'var(--text-sm)', textAlign: 'center', padding: '1rem' }}>No meals logged yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Mood */}
        <div className="card">
          <div className="card-head">
            <span className="card-title">😊 Mood Today</span>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {MOODS.map(m => {
                const [emoji, key] = m.split(' ');
                return (
                  <button key={key}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem',
                      padding: '0.65rem 1rem', borderRadius: 'var(--r-lg)',
                      border: `1px solid ${today.mood === key ? 'var(--primary)' : 'var(--border)'}`,
                      background: today.mood === key ? 'var(--primary-glow)' : 'transparent',
                      cursor: 'pointer', color: 'var(--text-1)', fontSize: 'var(--text-sm)',
                      fontWeight: today.mood === key ? 700 : 400, transition: 'all var(--t-fast)',
                    }}
                    onClick={() => updateField('mood', key)}>
                    <span style={{ fontSize: '1.2rem' }}>{emoji}</span>
                    <span style={{ textTransform: 'capitalize' }}>{key}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Weekly charts */}
      {weeklyData.length > 1 && (
        <div className="card">
          <div className="card-head">
            <span className="card-title">📈 Weekly Overview</span>
            <span className="card-badge badge-blue">Last 7 days</span>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData.map(d => ({
                date: new Date(d.date).toLocaleDateString('en-IN', { weekday: 'short' }),
                Water: d.water, Sleep: d.sleepHrs, Workout: Math.round(d.workoutMins / 10),
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Bar dataKey="Water"   fill="var(--cyan)"   radius={[3,3,0,0]} />
                <Bar dataKey="Sleep"   fill="var(--purple)" radius={[3,3,0,0]} />
                <Bar dataKey="Workout" fill="var(--green)"  radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}