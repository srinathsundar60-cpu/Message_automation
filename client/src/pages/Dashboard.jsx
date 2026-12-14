import { useAuth } from '../auth.jsx';
import { useApi } from '../api.js';
import { Page, Stat, Table } from '../components.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats } = useApi('/stats');
  const { data: deps } = useApi(user.role === 'admin' ? '/departments' : null);
  return (
    <Page title="Dashboard">
      <div className="stats">{stats.map(s => <Stat key={s.label} {...s} />)}</div>
      {user.role === 'admin' && (
        <>
          <h3>Departments</h3>
          <Table rows={deps} cols={[{ label: 'Department', key: 'name' }, { label: 'Proctors', key: 'proctorCount' }, { label: 'Students', key: 'studentCount' },
            { label: 'Y1', key: 'y1' }, { label: 'Y2', key: 'y2' }, { label: 'Y3', key: 'y3' }, { label: 'Y4', key: 'y4' }]} />
        </>
      )}
    </Page>
  );
}
