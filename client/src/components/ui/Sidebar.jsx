import { useApp } from '../../store/AppContext';

const NAV = [
  { id: 'overview',  icon: '🏠', label: 'Overview' },
  { id: 'analyze',   icon: '📊', label: 'Analyze' },
  { id: 'predict',   icon: '🔬', label: 'Disease Risk' },
  { id: 'cycle',     icon: '🌸', label: 'Cycle Tracker' },
  { id: 'growth',    icon: '📏', label: 'Growth Monitor' },
  { id: 'daily',     icon: '📅', label: 'Daily Tracker' },
  { id: 'history',   icon: '📋', label: 'History' },
  { id: 'goals',     icon: '🎯', label: 'Goals' },
  { id: 'profile',   icon: '👤', label: 'Profile' },
];

const styles = {
  sidebar: {
    position: 'fixed', left: 0, top: 0, width: 'var(--sidebar-w)',
    height: '100dvh', background: 'var(--surface)',
    borderRight: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column', zIndex: 100, overflowY: 'auto',
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: '0.75rem',
    padding: '1.25rem 1.25rem 1rem',
    borderBottom: '1px solid var(--border)',
  },
  logoText: { fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-1)' },
  nav: { flex: 1, padding: '0.75rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '2px' },
  item: (active) => ({
    display: 'flex', alignItems: 'center', gap: '0.7rem',
    padding: '0.6rem 0.85rem', borderRadius: 'var(--r-lg)',
    cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: active ? 600 : 500,
    color: active ? '#fff' : 'var(--text-2)',
    background: active ? 'var(--primary)' : 'transparent',
    transition: 'all var(--t-fast)',
    border: 'none', width: '100%', textAlign: 'left',
  }),
  footer: { padding: '0.75rem', borderTop: '1px solid var(--border)' },
};

export default function Sidebar() {
  const { ui, setTab, auth, authDispatch } = useApp();
  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-label="Smart Health">
          <rect width="28" height="28" rx="8" fill="#3b82f6"/>
          <path d="M9 14h3l2-5 3 10 2-5h3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span style={styles.logoText}>SmartHealth</span>
      </div>

      <nav style={styles.nav} aria-label="Main navigation">
        {NAV.map(n => (
          <button key={n.id} style={styles.item(ui.activeTab === n.id)}
            onClick={() => setTab(n.id)}>
            <span>{n.icon}</span>
            <span>{n.label}</span>
          </button>
        ))}
      </nav>

      <div style={styles.footer}>
        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-3)', marginBottom: '0.5rem', paddingLeft: '0.5rem' }}>
          Logged in as <strong style={{ color: 'var(--text-2)' }}>{auth.user?.username}</strong>
        </div>
        <button style={styles.item(false)}
          onClick={() => authDispatch({ type: 'AUTH_LOGOUT' })}>
          <span>🚪</span><span>Logout</span>
        </button>
      </div>
    </aside>
  );
}