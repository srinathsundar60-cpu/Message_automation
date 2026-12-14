import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useApi } from '../api.js';
import { Page, Stat, Table } from '../components.jsx';

const statIcons = {
  Departments: 'building',
  'Dept admins': 'shield',
  Proctors: 'user',
  Students: 'users',
  Unassigned: 'alert',
  'Invalid numbers': 'alert',
  Wards: 'users',
  Sent: 'check',
  Failed: 'alert',
};

const roleTitle = { admin: 'Admin', dept: 'Department Admin', proctor: 'Proctor' };

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats } = useApi('/stats');
  const { data: deps } = useApi(user.role === 'admin' ? '/departments' : null);

  return (
    <Page
      title="Dashboard Overview"
      subtitle={`Welcome back, ${user.name} (${roleTitle[user.role]}). Here's what's happening today.`}
    >
      <div className="stats">
        {stats.map(s => <Stat key={s.label} {...s} icon={statIcons[s.label] || 'dashboard'} />)}
      </div>

      {user.role === 'admin' && (
        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">Departments Overview</div>
            <Link to="/departments" className="accent-text" style={{ textDecoration: 'none', fontWeight: 600, fontSize: 13 }}>
              View All →
            </Link>
          </div>
          <Table
            rows={deps}
            cols={[
              { label: 'Department', render: d => <b style={{ color: '#fff' }}>{d.name}</b> },
              { label: 'Proctors', key: 'proctorCount' },
              { label: 'Students', key: 'studentCount' },
              { label: 'Y1', key: 'y1' },
              { label: 'Y2', key: 'y2' },
              { label: 'Y3', key: 'y3' },
              { label: 'Y4', key: 'y4' },
            ]}
          />
        </div>
      )}

      {user.role !== 'admin' && (
        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">Quick Actions</div>
          </div>
          <div className="row wrap">
            {user.role === 'dept' ? (
              <>
                <Link to="/students" className="btn">Manage Students</Link>
                <Link to="/assign" className="btn">Assign Proctors</Link>
                <Link to="/proctors" className="btn">Manage Proctors</Link>
                <Link to="/template" className="btn primary">Edit Message Template</Link>
              </>
            ) : (
              <>
                <Link to="/marks" className="btn">Enter Marks</Link>
                <Link to="/analysis" className="btn">View Analysis</Link>
                <Link to="/send" className="btn primary">Send Parent Messages</Link>
              </>
            )}
          </div>
        </div>
      )}
    </Page>
  );
}
