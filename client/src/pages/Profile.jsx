import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { api, notify, useApi } from '../api.js';
import { Modal, Page, Stat } from '../components.jsx';
import { Icon } from '../icons.jsx';

const roleLabel = { admin: 'ADMIN', dept: 'DEPARTMENT ADMIN', proctor: 'PROCTOR' };

export default function Profile() {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', photo: user.photo || '' });
  const { data: dep } = useApi(user.role !== 'admin' ? '/department' : null, null);
  const { data: stats } = useApi('/stats');

  const photo = e => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 300000) return notify('Photo must be under 300 KB', 'error');
    const r = new FileReader(); r.onload = () => setF({ ...f, photo: r.result }); r.readAsDataURL(file);
  };

  const save = async e => {
    e.preventDefault();
    try {
      setUser(await api('/auth/me', { method: 'PUT', body: f }));
      notify('Profile updated');
      setEditing(false);
    } catch (err) { notify(err.message, 'error'); }
  };

  return (
    <Page title="My Profile" subtitle="Manage your personal information and view your stats.">
      <div className="profile-grid">
        <div className="profile-card">
          {user.photo
            ? <img className="avatar lg" src={user.photo} alt="" />
            : <div className="avatar lg">{(user.name || 'U')[0].toUpperCase()}</div>}
          <div>
            <h2 style={{ fontSize: 20, color: '#fff' }}>{user.name}</h2>
            <div className="sidebar-user-role" style={{ marginTop: 4 }}>{roleLabel[user.role] || user.role}</div>
          </div>
          <span className="badge good">ACTIVE</span>
          <button
            className="btn primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}
            onClick={() => { setF({ name: user.name, phone: user.phone || '', photo: user.photo || '' }); setEditing(true); }}
          >
            <Icon.edit /> Edit Profile
          </button>

          <div className="profile-meta">
            <div className="profile-meta-row"><Icon.mail /><span>{user.email}</span></div>
            <div className="profile-meta-row"><Icon.phone /><span>{user.phone || 'Not set'}</span></div>
            {user.role !== 'admin' && (
              <div className="profile-meta-row"><Icon.building /><span>{dep?.name || 'Department'}</span></div>
            )}
          </div>
        </div>

        <div className="stats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          {stats.map(s => <Stat key={s.label} {...s} icon="check" />)}
        </div>
      </div>

      {editing && (
        <Modal title="Edit Profile" onClose={() => setEditing(false)}>
          <form className="form" onSubmit={save}>
            <div className="row" style={{ gap: 14 }}>
              {f.photo ? <img className="avatar" src={f.photo} alt="" /> : <div className="avatar">{(f.name || 'U')[0].toUpperCase()}</div>}
              <label className="field" style={{ flex: 1 }}>
                <span>Photo (optional, max 300 KB)</span>
                <input type="file" accept="image/*" onChange={photo} />
              </label>
            </div>
            <label className="field"><span>Name</span><input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required /></label>
            <label className="field"><span>Email</span><input value={user.email} disabled /></label>
            <label className="field"><span>Phone</span><input value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></label>
            <button className="btn primary" style={{ justifyContent: 'center' }}>Save Changes</button>
          </form>
        </Modal>
      )}
    </Page>
  );
}
