import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { qs, useApi } from '../api.js';
import { Page, Select, Table } from '../components.jsx';

export default function Logs() {
  const { user } = useAuth();
  const [dep, setDep] = useState('');
  const { data: deps } = useApi(user.role === 'admin' ? '/departments' : null);
  const { data } = useApi('/logs' + qs({ departmentId: dep }));
  return (
    <Page title="Audit logs" actions={user.role === 'admin' && <Select value={dep} onChange={setDep} blank="All departments" options={deps.map(d => ({ value: d.id, label: d.name }))} />}>
      <Table rows={data} cols={[
        { label: 'Time', render: l => new Date(l.time).toLocaleString() }, { label: 'User', key: 'userName' },
        { label: 'Role', key: 'role' }, { label: 'Department', key: 'department' }, { label: 'Action', key: 'action' }]} />
    </Page>
  );
}
