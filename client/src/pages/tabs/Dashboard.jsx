import { useEffect } from 'react';
import Sidebar    from '../components/ui/Sidebar';
import Topbar     from '../components/ui/Topbar';
import BottomNav  from '../components/ui/BottomNav';
import Toast      from '../components/ui/Toast';
import { useApp } from '../store/AppContext';

// ── Tab pages (all must live in src/pages/tabs/) ──
import Overview     from './tabs/Overview';
import Analyze      from './tabs/Analyze';
import Predict      from './tabs/Predict';
import Cycle        from './tabs/Cycle';
import Growth       from './tabs/Growth';
import DailyTracker from './tabs/DailyTracker';
import History      from './tabs/History';
import Goals        from './tabs/Goals';
import Profile      from './tabs/Profile';

const TABS = {
  overview : Overview,
  analyze  : Analyze,
  predict  : Predict,
  cycle    : Cycle,
  growth   : Growth,
  daily    : DailyTracker,
  history  : History,
  goals    : Goals,
  profile  : Profile,
};

export default function Dashboard() {
  const { ui } = useApp();
  const ActivePage = TABS[ui.activeTab] || Overview;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', ui.darkMode ? 'dark' : 'light');
  }, [ui.darkMode]);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        <main>
          <ActivePage />
        </main>
      </div>
      <BottomNav />
      <Toast />
    </div>
  );
}