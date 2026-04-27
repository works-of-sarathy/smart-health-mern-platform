import { useEffect, useState } from 'react';
import { useApp } from '../../store/AppContext';
import api from '../../api/client';

const GOAL_TYPES = ['water','sleep','workout','weight','steps','custom'];

export default function Goals() {
  const { health, healthDispatch, toast } = useApp();
  const goals = health.goals || [];
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', type: 'water', target: '', unit: '', deadline: '' });

  useEffect(() => {
    api.get('/goals')
      .then(({ data }) => healthDispatch({ type: 'HEALTH_SET_GOALS', payload: data }))
      .catch(() => {});
  }, []);

  const createGoal = async (e) => {
    e.preventDefault();
    if (!form.title || !form.target) return toast('Title and target required', 'error');
    try {
      const { data } = await api.post('/goals', form);
      healthDispatch({ type: 'HEALTH_SET_GOALS', payload: [data, ...goals] });
      toast('Goal created! 🎯'); setShowForm(false);
      setForm({ title: '', type: 'water', target: '', unit: '', deadline: '' });
    } catch { toast('Failed to create goal', 'error'); }
  };

  const toggleComplete = async (goal) => {
    try {
      const { data } = await api.patch(`/goals/${goal._id}`, {
        completed: !goal.completed, completedAt: !goal.completed ? new Date() : null,
      });
      healthDispatch({ type: 'HEALTH_SET_GOALS', payload: goals.map(g => g._id === data._id ? data : g) });
    } catch { toast('Update failed', 'error'); }
  };

  const deleteGoal = async (id) => {
    try {
      await api.delete(`/goals/${id}`);
      healthDispatch({ type: 'HEALTH_SET_GOALS', payload: goals.filter(g => g._id !== id) });
      toast('Goal deleted');
    } catch { toast('Delete failed', 'error'); }
  };

  const active    = goals.filter(g => !g.completed);
  const completed = goals.filter(g => g.completed);

  return (
    <div className="dash-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div className="section-hd" style={{ marginBottom: 0 }}>
          <h2>Goals</h2>
          <p>Set and track your health goals</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(s => !s)}>
          {showForm ? '✕ Cancel' : '+ New Goal'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="card-head"><span className="card-title">🎯 Create Goal</span></div>
          <div className="card-body">
            <form onSubmit={createGoal}>
              <div className="form-row">
                <div className="field-group">
                  <label className="field-label">Goal Title</label>
                  <input className="field-input" placeholder="e.g. Drink 8 glasses daily"
                    value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="field-group">
                  <label className="field-label">Type</label>
                  <select className="select-input" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                    {GOAL_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="field-group">
                  <label className="field-label">Target</label>
                  <input className="field-input" type="number" placeholder="e.g. 8"
                    value={form.target} onChange={e => setForm(p => ({ ...p, target: e.target.value }))} />
                </div>
                <div className="field-group">
                  <label className="field-label">Unit</label>
                  <input className="field-input" placeholder="e.g. glasses, km, kg"
                    value={form.unit} onChange={e => setForm(p => ({ ...p, unit: e.target.value }))} />
                </div>
              </div>
              <div className="field-group">
                <label className="field-label">Deadline (optional)</label>
                <input className="field-input" type="date" value={form.deadline}
                  onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} />
              </div>
              <button className="btn-primary" type="submit" style={{ width: '100%', padding: '0.8rem' }}>Create Goal</button>
            </form>
          </div>
        </div>
      )}

      {goals.length === 0 ? (
        <div className="analyze-empty">
          <div className="e-icon">🎯</div>
          <p>No goals yet.<br/>Create your first health goal!</p>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-2)', marginBottom: '0.75rem' }}>Active Goals ({active.length})</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {active.map(g => (
                  <div key={g._id} className="card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => toggleComplete(g)}
                      style={{ width: 22, height: 22, borderRadius: '50%', border: '2px solid var(--border)',                       background: 'transparent', cursor: 'pointer', flexShrink: 0, transition: 'all var(--t-fast)',
                    }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-1)', fontSize: 'var(--text-sm)' }}>{g.title}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-3)' }}>
                        Target: {g.target} {g.unit} · Type: {g.type}
                        {g.deadline && ` · Due: ${new Date(g.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
                      </div>
                    </div>
                    <button className="btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: 'var(--text-xs)' }}
                      onClick={() => deleteGoal(g._id)}>Delete</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {completed.length > 0 && (
            <>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--green)', marginBottom: '0.75rem' }}>✅ Completed ({completed.length})</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {completed.map(g => (
                  <div key={g._id} className="card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', opacity: 0.6 }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12 }}>✓</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-1)', fontSize: 'var(--text-sm)', textDecoration: 'line-through' }}>{g.title}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-3)' }}>Completed</div>
                    </div>
                    <button className="btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: 'var(--text-xs)' }}
                      onClick={() => deleteGoal(g._id)}>Delete</button>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}