import { useApp } from '../../store/AppContext';

const BOTTOM_NAV = [
  { id: 'overview', icon: '🏠', label: 'Home' },
  { id: 'analyze',  icon: '📊', label: 'Analyze' },
  { id: 'predict',  icon: '🔬', label: 'Risk' },
  { id: 'daily',    icon: '📅', label: 'Daily' },
  { id: 'profile',  icon: '👤', label: 'Profile' },
];

export default function BottomNav() {
  const { ui, setTab } = useApp();
  return (
    <nav style={{
      display: 'none',
      position: 'fixed', bottom: 0, left: 0, right: 0,
      background: 'var(--surface)', borderTop: '1px solid var(--border)',
      padding: '0.5rem 0', zIndex: 100,
    }}
    className="mobile-bottom-nav">
      {BOTTOM_NAV.map(n => (
        <button key={n.id}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
            flex: 1, padding: '0.4rem', background: 'none', border: 'none', cursor: 'pointer',
            color: ui.activeTab === n.id ? 'var(--primary)' : 'var(--text-3)',
            fontSize: 'var(--text-xs)', fontWeight: 500,
          }}
          onClick={() => setTab(n.id)}>
          <span style={{ fontSize: '1.25rem' }}>{n.icon}</span>
          <span>{n.label}</span>
        </button>
      ))}
    </nav>
  );
}