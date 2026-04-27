export function SkeletonCard({ lines = 3, height = 120 }) {
  return (
    <div className="card" style={{ padding: 'var(--sp-5)', height }}>
      <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 'var(--sp-3)' }} />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 10, width: i === lines - 1 ? '60%' : '100%', marginBottom: 'var(--sp-2)' }} />
      ))}
    </div>
  );
}

export function SkeletonStats({ count = 4 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px,1fr))', gap: 'var(--sp-4)' }}>
      {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} lines={2} height={110} />)}
    </div>
  );
}