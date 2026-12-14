import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth.jsx';
import { Toast } from './components.jsx';
import Layout from './Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Profile from './pages/Profile.jsx';
import Logs from './pages/Logs.jsx';
import { Admins, DeptAdmins, Departments } from './pages/AdminPages.jsx';
import { DeptEdit, Assign, Proctors, Subjects, Template } from './pages/DeptPages.jsx';
import Students from './pages/Students.jsx';
import Marks from './pages/Marks.jsx';
import Analysis from './pages/Analysis.jsx';
import Send from './pages/Send.jsx';
import Messages from './pages/Messages.jsx';

const routes = {
  admin: { '/': Dashboard, '/departments': Departments, '/dept-admins': DeptAdmins, '/admins': Admins, '/logs': Logs, '/profile': Profile },
  dept: { '/': Dashboard, '/department': DeptEdit, '/students': Students, '/assign': Assign, '/proctors': Proctors, '/subjects': Subjects, '/template': Template, '/logs': Logs, '/profile': Profile },
  proctor: { '/': Dashboard, '/students': Students, '/marks': Marks, '/analysis': Analysis, '/send': Send, '/messages': Messages, '/profile': Profile },
};

function Shell() {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user) return <Routes><Route path="/login" element={<Login />} /><Route path="*" element={<Navigate to="/login" />} /></Routes>;
  return (
    <Layout>
      <Routes>
        {Object.entries(routes[user.role]).map(([p, C]) => <Route key={p} path={p} element={<C />} />)}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}
export default () => <AuthProvider><Shell /><Toast /></AuthProvider>;
