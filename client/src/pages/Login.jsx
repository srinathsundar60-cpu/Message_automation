import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { notify } from '../api.js';

const demo = [['Admin', 'srianthsundar60@gmail.com', 'admin123'], ['Dept admin', 'srinathsundar363@gmail.com', 'dpadmin123'], ['Proctor', 'merabean69@gmail.com', 'proc123']];

export default function Login() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  if (user) return <Navigate to="/" />;
  const submit = async e => { e.preventDefault(); try { await login(email, password); } catch (err) { notify(err.message, 'error'); } };
  return (
    <div className="login">
      <form className="card form" onSubmit={submit}>
        <h2>Proctor Portal</h2>
        <label className="field"><span>Email</span><input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
        <label className="field"><span>Password</span><input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        <button className="btn primary">Log in</button>
        <div className="row wrap"><span className="muted">Demo:</span>
          {demo.map(([n, e, p]) => <button type="button" key={n} className="btn sm" onClick={() => { setEmail(e); setPassword(p); }}>{n}</button>)}
        </div>
      </form>
    </div>
  );
}
