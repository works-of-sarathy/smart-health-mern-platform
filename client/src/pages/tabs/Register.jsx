import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import api from '../api/client';

export default function Register() {
  const { authDispatch, toast } = useApp();
  const nav = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = async (e) => {
    e.preventDefault(); setError('');
    if (!form.username || !form.password) return setError('Username and password required.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      authDispatch({ type: 'AUTH_LOGIN', payload: data });
      toast(`Account created! Welcome, ${data.user.username} 🎉`);
      nav('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '1.5rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: 420, padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <svg width="40" height="40" viewBox="0 0 28 28" fill="none" style={{ margin: '0 auto 1rem' }}>
            <rect width="28" height="28" rx="8" fill="#3b82f6"/>
            <path d="M9 14h3l2-5 3 10 2-5h3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--text-1)', marginBottom: '0.35rem' }}>Create account</h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-3)' }}>Start your health journey</p>
        </div>
        {error && (
          <div style={{ background: 'var(--red-bg)', color: '#fca5a5', padding: '0.7rem 1rem', borderRadius: 'var(--r-lg)', fontSize: 'var(--text-sm)', marginBottom: '1.25rem', border: '1px solid rgba(239,68,68,0.25)' }}>
            {error}
          </div>
        )}
        <form onSubmit={handle}>
          <div className="field-group">
            <label className="field-label">Username</label>
            <input className="field-input" type="text" placeholder="Choose a username" autoFocus
              value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} />
          </div>
          <div className="field-group">
            <label className="field-label">Email (optional)</label>
            <input className="field-input" type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
          </div>
          <div className="field-group">
            <label className="field-label">Password</label>
            <input className="field-input" type="password" placeholder="Min. 6 characters"
              value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
          </div>
          <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', padding: '0.8rem', marginTop: '0.5rem' }}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: 'var(--text-sm)', color: 'var(--text-3)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}