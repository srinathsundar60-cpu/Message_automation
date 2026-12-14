import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { notify } from '../api.js';

const demo = [
  ['Admin', 'srianthsundar60@gmail.com', 'admin123'],
  ['Dept Admin', 'srinathsundar363@gmail.com', 'dpadmin123'],
  ['Proctor', 'merabean69@gmail.com', 'proc123'],
];

export default function Login() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  if (user) return <Navigate to="/" />;

  const submit = async e => {
    e.preventDefault();
    try { await login(email, password); notify('Logged in successfully!'); }
    catch (err) { notify(err.message, 'error'); }
  };

  return (
    <div className="login">
      <form className="card form" onSubmit={submit}>
        <div style={{ marginBottom: 4 }}>
          <div className="brand" style={{ padding: 0, fontSize: 24 }}>proctor<span>.</span></div>
          <p className="muted" style={{ margin: '6px 0 0', fontSize: 13 }}>Sign in to your account to continue.</p>
        </div>
        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
        </label>
        <button className="btn primary" style={{ justifyContent: 'center', marginTop: 4 }}>Log in</button>
        <div className="row wrap" style={{ marginTop: 4 }}>
          <span className="muted" style={{ fontSize: 12 }}>Demo:</span>
          {demo.map(([n, e, p]) => (
            <button type="button" key={n} className="btn sm" onClick={() => { setEmail(e); setPassword(p); }}>{n}</button>
          ))}
        </div>
      </form>
    </div>
  );
}
