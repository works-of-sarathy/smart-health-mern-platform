export default function StatCard({ icon, label, value, color = 'var(--primary)', sub }) {
  return (
    <div className="card" style={{ padding: 'var(--sp-5)' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--sp-3)' }}>
        <div style={{ fontSize: '1.75rem' }}>{icon}</div>
        {sub && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-3)' }}>{sub}</span>}
      </div>
      <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color, marginBottom: 'var(--sp-1)', fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-3)', fontWeight: 500 }}>{label}</div>
    </div>
  );
}