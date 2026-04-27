import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const nav = useNavigate();
  return (
    <div style={{ minHeight: '100dvh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '1.25rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="8" fill="#3b82f6"/>
            <path d="M9 14h3l2-5 3 10 2-5h3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-1)' }}>SmartHealth</span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-ghost" onClick={() => nav('/login')}>Login</button>
          <button className="btn-primary" onClick={() => nav('/register')}>Get Started</button>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: 'rgba(59,130,246,0.1)', color: '#60a5fa', padding: '0.4rem 1rem', borderRadius: 'var(--r-full)', fontSize: 'var(--text-xs)', fontWeight: 600, marginBottom: '1.5rem', border: '1px solid rgba(59,130,246,0.2)' }}>
          AI-Powered Health Platform
        </div>
        <h1 style={{ fontSize: 'clamp(2rem,5vw,3.5rem)', fontWeight: 900, color: 'var(--text-1)', lineHeight: 1.15, maxWidth: '720px', marginBottom: '1.25rem' }}>
          Your Complete Smart<br/>
          <span style={{ color: 'var(--primary)' }}>Health Dashboard</span>
        </h1>
        <p style={{ fontSize: 'var(--text-lg)', color: 'var(--text-2)', maxWidth: '540px', marginBottom: '2.5rem', lineHeight: 1.7 }}>
          BMI analysis, AI-powered diet recommendations, disease risk scoring, menstrual tracking, growth monitoring, sleep &amp; workout logging — all in one platform.
        </p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }} onClick={() => nav('/register')}>
            Start for Free →
          </button>
          <button className="btn-ghost" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }} onClick={() => nav('/login')}>
            Sign In
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginTop: '4rem', maxWidth: '900px', width: '100%', textAlign: 'left' }}>
          {[
            { icon: '📊', title: 'BMI & Calorie Analysis', desc: 'Personalized metrics with diet recommendations' },
            { icon: '🔬', title: 'Disease Risk Prediction', desc: 'AI-powered diabetes & hypertension assessment' },
            { icon: '🌸', title: 'Menstrual Cycle Tracker', desc: 'Cycle predictions & fertility windows' },
            { icon: '📏', title: 'Child Growth Monitor', desc: 'WHO reference comparisons & growth alerts' },
            { icon: '📅', title: 'Daily Health Tracker', desc: 'Water, sleep, workout, meals & mood logging' },
            { icon: '📈', title: 'Analytics & History', desc: 'Trends, charts and performance insights' },
          ].map((f, i) => (
            <div key={i} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{f.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-base)', color: 'var(--text-1)', marginBottom: '0.35rem' }}>{f.title}</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-3)' }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}