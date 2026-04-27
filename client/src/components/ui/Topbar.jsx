import { useApp } from '../../store/AppContext';

export default function Topbar() {
  const { auth, ui, uiDispatch } = useApp();

  const labels = {
    overview: 'Overview', analyze: 'Health Analysis', predict: 'Disease Risk',
    cycle: 'Cycle Tracker', growth: 'Growth Monitor', daily: 'Daily Tracker',
    history: 'History', goals: 'Goals', profile: 'Profile',
  };

  return (
    <header style={{
      position: 'fixed', top: 0, left: 'var(--sidebar-w)', right: 0,
      height: 'var(--topbar-h)', background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 1.5rem', zIndex: 50,
    }}>
      <h1 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-1)' }}>
        {labels[ui.activeTab] || 'Dashboard'}
      </h1>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <button
          aria-label="Toggle dark mode"
          style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--r-lg)', padding: '0.45rem 0.7rem', cursor: 'pointer', fontSize: '1rem' }}
          onClick={() => uiDispatch({ type: 'UI_TOGGLE_DARK' })}
        >
          {ui.darkMode ? '☀️' : '🌙'}
        </button>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 'var(--text-sm)', fontWeight: 700, color: '#fff',
        }}>
          {auth.user?.username?.[0]?.toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
}