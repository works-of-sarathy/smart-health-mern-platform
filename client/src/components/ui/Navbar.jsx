import { useApp } from '../../store/AppContext';

const PAGE_LABELS = {
  overview: 'Overview',
  analyze:  'Health Analysis',
  predict:  'Disease Risk',
  cycle:    'Cycle Tracker',
  growth:   'Growth Monitor',
  daily:    'Daily Tracker',
  history:  'History',
  goals:    'Goals',
  profile:  'Profile',
};

/**
 * Navbar — Mobile-only top bar.
 * Shown below 768px. Desktop uses Topbar.jsx + Sidebar.jsx instead.
 */
export default function Navbar() {
  const { auth, authDispatch, ui, uiDispatch, setTab } = useApp();

  const currentLabel = PAGE_LABELS[ui.activeTab] || 'SmartHealth';

  return (
    <>
      <style>{`
        .mobile-navbar {
          display: none;
        }
        @media (max-width: 768px) {
          .mobile-navbar {
            display: flex;
            position: fixed;
            top: 0; left: 0; right: 0;
            height: 56px;
            background: var(--surface);
            border-bottom: 1px solid var(--border);
            align-items: center;
            justify-content: space-between;
            padding: 0 1rem;
            z-index: 200;
          }
          /* Push content below navbar on mobile */
          .main-content {
            padding-top: 56px !important;
          }
        }
      `}</style>

      <header className="mobile-navbar" role="banner">
        {/* Logo / back button area */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <svg
            width="26" height="26" viewBox="0 0 28 28" fill="none"
            aria-label="SmartHealth logo"
            onClick={() => setTab('overview')}
            style={{ cursor: 'pointer', flexShrink: 0 }}
          >
            <rect width="28" height="28" rx="7" fill="#3b82f6"/>
            <path d="M9 14h3l2-5 3 10 2-5h3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{
            fontWeight: 700,
            fontSize: 'var(--text-base)',
            color: 'var(--text-1)',
            letterSpacing: '-0.01em',
          }}>
            {currentLabel}
          </span>
        </div>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Dark mode toggle */}
          <button
            aria-label={ui.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => uiDispatch({ type: 'UI_TOGGLE_DARK' })}
            style={{
              width: 34, height: 34,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderRadius: 'var(--r-lg)',
              border: '1px solid var(--border)',
              background: 'transparent',
              cursor: 'pointer',
              fontSize: '0.95rem',
              color: 'var(--text-2)',
              transition: 'all var(--t-fast)',
            }}
          >
            {ui.darkMode ? '☀️' : '🌙'}
          </button>

          {/* Avatar → profile */}
          <button
            aria-label="Go to profile"
            onClick={() => setTab('profile')}
            style={{
              width: 34, height: 34,
              borderRadius: '50%',
              background: 'var(--primary)',
              border: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800,
              fontSize: 'var(--text-sm)',
              color: '#fff',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {auth.user?.username?.[0]?.toUpperCase() || 'U'}
          </button>
        </div>
      </header>
    </>
  );
}