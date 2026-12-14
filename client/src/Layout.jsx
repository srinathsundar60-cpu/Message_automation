import { NavLink } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import { Icon } from './icons.jsx';

const nav = {
  admin: [
    ['/', 'Dashboard', 'dashboard'],
    ['/departments', 'Departments', 'building'],
    ['/dept-admins', 'Dept Admins', 'users'],
    ['/admins', 'Admins', 'shield'],
    ['/logs', 'Audit Logs', 'clipboard'],
    ['/profile', 'Profile', 'user'],
  ],
  dept: [
    ['/', 'Dashboard', 'dashboard'],
    ['/department', 'Department', 'building'],
    ['/students', 'Students', 'users'],
    ['/assign', 'Assign', 'clipboard'],
    ['/proctors', 'Proctors', 'user'],
    ['/subjects', 'Subjects', 'book'],
    ['/template', 'Template', 'message'],
    ['/logs', 'Logs', 'shield'],
    ['/profile', 'Profile', 'user'],
  ],
  proctor: [
    ['/', 'Dashboard', 'dashboard'],
    ['/students', 'Students', 'users'],
    ['/marks', 'Enter Marks', 'clipboard'],
    ['/analysis', 'Analysis', 'chart'],
    ['/send', 'Send Message', 'send'],
    ['/messages', 'Audit Log', 'message'],
    ['/profile', 'Profile', 'user'],
  ],
};

const roleLabel = { admin: 'ADMIN', dept: 'DEPT ADMIN', proctor: 'PROCTOR' };

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="layout">
      <aside>
        <div className="brand">proctor<span>.</span></div>
        <div className="sidebar-user">
          {user.photo
            ? <img className="avatar" src={user.photo} alt="" />
            : <div className="avatar">{(user.name || 'U')[0].toUpperCase()}</div>}
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-role">{roleLabel[user.role] || user.role}</div>
          </div>
        </div>
        <nav>
          {nav[user.role].map(([to, label, icon]) => {
            const Ico = Icon[icon] || Icon.dashboard;
            return (
              <NavLink key={to} to={to} end={to === '/'}>
                <Ico />
                <span>{label}</span>
              </NavLink>
            );
          })}
        </nav>
        <button className="logout-btn" onClick={logout}>
          <Icon.logout />
          <span>Logout</span>
        </button>
      </aside>
      <div className="main">
        <main>{children}</main>
      </div>
    </div>
  );
}
