import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { api, notify, useApi } from '../api.js';
import { Page } from '../components.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', photo: user.photo || '' });
  const { data: dep } = useApi(user.role === 'dept' ? '/department' : null, null);
  const photo = e => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 300000) return notify('Photo must be under 300 KB', 'error');
    const r = new FileReader(); r.onload = () => setF({ ...f, photo: r.result }); r.readAsDataURL(file);
  };
  const save = async e => { e.preventDefault(); try { setUser(await api('/auth/me', { method: 'PUT', body: f })); notify('Saved'); } catch (err) { notify(err.message, 'error'); } };
  return (
    <Page title="Profile">
      <form className="card form narrow" onSubmit={save}>
        {f.photo ? <img className="avatar" src={f.photo} alt="" /> : <div className="avatar">{user.name[0]}</div>}
        <label className="field"><span>Photo (optional)</span><input type="file" accept="image/*" onChange={photo} /></label>
        <label className="field"><span>Name</span><input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required /></label>
        <label className="field"><span>Email</span><input value={user.email} disabled /></label>
        <label className="field"><span>Phone</span><input value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></label>
        {user.role !== 'admin' && <label className="field"><span>Department</span><input value={dep?.name || ''} disabled placeholder="-" /></label>}
        <button className="btn primary">Save</button>
      </form>
    </Page>
  );
}
