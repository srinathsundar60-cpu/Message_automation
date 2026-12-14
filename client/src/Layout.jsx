import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from './auth.jsx';

const nav = {
  admin: [['/', 'Dashboard'], ['/departments', 'Departments'], ['/dept-admins', 'Dept admins'], ['/admins', 'Admins'], ['/logs', 'Audit logs'], ['/profile', 'Profile']],
  dept: [['/', 'Dashboard'], ['/department', 'Department'], ['/students', 'Students'], ['/assign', 'Assign'], ['/proctors', 'Proctors'], ['/subjects', 'Subjects'], ['/template', 'Template'], ['/logs', 'Logs'], ['/profile', 'Profile']],
  proctor: [['/', 'Dashboard'], ['/students', 'Students'], ['/marks', 'Enter marks'], ['/analysis', 'Analysis'], ['/send', 'Send message'], ['/messages', 'Audit log'], ['/profile', 'Profile']],
};
const title = { admin: 'Overall admin', dept: 'Department admin', proctor: 'Proctor' };

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const toggle = () => {
    const t = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t; localStorage.setItem('theme', t); setTheme(t);
  };
  return (
    <div className="layout">
      <aside>
        <div className="brand">Proctor Portal</div>
        <nav>{nav[user.role].map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}</nav>
      </aside>
      <div className="main">
        <header>
          <div><b>{user.name}</b> <span className="muted">{title[user.role]}</span></div>
          <div className="row">
            <button className="btn sm" onClick={toggle}>{theme === 'light' ? 'Dark' : 'Light'}</button>
            <button className="btn sm" onClick={logout}>Logout</button>
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
