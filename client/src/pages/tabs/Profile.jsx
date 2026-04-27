import { useState } from 'react';
import { useApp } from '../../store/AppContext';
import api from '../../api/client';

export default function Profile() {
  const { auth, authDispatch, toast } = useApp();
  const user = auth.user || {};
  const [form, setForm] = useState({ email: user.email || '', currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (form.newPassword && form.newPassword.length < 6) return toast('New password min 6 chars', 'error');
    setSaving(true);
    try {
      const update = {};
      if (form.email) update.email = form.email;
      if (form.newPassword) update.password = form.newPassword;
      const { data } = await api.put('/auth/profile', update);
      authDispatch({ type: 'AUTH_LOGIN', payload: { ...auth, user: data.user } });
      toast('Profile updated! ✅');
      setForm(p => ({ ...p, currentPassword: '', newPassword: '' }));
    } catch (err) {
      toast(err.response?.data?.error || 'Update failed', 'error');
    } finally { setSaving(false); }
  };

  return (
    <div className="dash-section">
      <div className="section-hd">
        <h2>Profile</h2>
        <p>Manage your account settings</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1.25rem', alignItems: 'start' }}>
        {/* Avatar card */}
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem', fontWeight: 800, color: '#fff',
            margin: '0 auto 1rem',
          }}>
            {user.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div style={{ fontWeight: 800, fontSize: 'var(--text-xl)', color: 'var(--text-1)', marginBottom: '0.25rem' }}>{user.username}</div>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-3)', marginBottom: '1.5rem' }}>{user.email || 'No email set'}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0.9rem', background: 'var(--bg)', borderRadius: 'var(--r-md)', fontSize: 'var(--text-sm)' }}>
              <span style={{ color: 'var(--text-3)' }}>Member since</span>
              <span>{user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : 'Today'}</span>
            </div>
          </div>
        </div>

        {/* Edit form */}
        <div className="card">
          <div className="card-head">
            <span className="card-title">⚙️ Account Settings</span>
          </div>
          <div className="card-body">
            <form onSubmit={save}>
              <div className="field-group">
                <label className="field-label">Username</label>
                <input className="field-input" value={user.username || ''} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-3)' }}>Username cannot be changed</span>
              </div>
              <div className="field-group">
                <label className="field-label">Email</label>
                <input className="field-input" type="email" placeholder="your@email.com"
                  value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="field-group">
                <label className="field-label">New Password</label>
                <input className="field-input" type="password" placeholder="Leave blank to keep current"
                  value={form.newPassword} onChange={e => setForm(p => ({ ...p, newPassword: e.target.value }))} />
              </div>
              <button className="btn-primary" type="submit" disabled={saving} style={{ width: '100%', padding: '0.8rem' }}>
                {saving ? 'Saving…' : '💾 Save Changes'}
              </button>
            </form>

            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--red)', marginBottom: '0.75rem' }}>Danger Zone</div>
              <button className="btn-danger" style={{ width: '100%', padding: '0.75rem' }}
                onClick={() => { if (window.confirm('Logout?')) authDispatch({ type: 'AUTH_LOGOUT' }); }}>
                🚪 Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}