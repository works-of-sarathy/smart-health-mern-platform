import { useApp } from '../../store/AppContext';

export default function Toast() {
  const { ui } = useApp();
  if (!ui.toasts.length) return null;
  return (
    <div className="toast-container">
      {ui.toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{t.type === 'success' ? '✅' : t.type === 'error' ? '❌' : 'ℹ️'}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}