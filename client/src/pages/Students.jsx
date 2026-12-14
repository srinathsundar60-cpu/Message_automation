import { useAuth } from '../auth.jsx';
import { api, notify } from '../api.js';
import CrudPage from '../CrudPage.jsx';
import { AvatarName, CsvButton } from '../components.jsx';

const years = [1, 2, 3, 4].map(y => ({ value: y, label: 'Year ' + y }));
const sems = [1, 2, 3, 4, 5, 6, 7, 8].map(s => ({ value: s, label: 'Sem ' + s }));

export default function Students() {
  const { user } = useAuth();
  const dept = user.role === 'dept';
  const upload = reload => async rows => {
    try {
      const r = await api('/students/upload', { method: 'POST', body: { rows } });
      notify(`Added ${r.added}, updated ${r.updated}, skipped ${r.rejected.length}${r.rejected[0] ? ` (row ${r.rejected[0].row}: ${r.rejected[0].reason})` : ''}`, r.rejected.length ? 'error' : 'ok');
      reload();
    } catch (e) { notify(e.message, 'error'); }
  };
  return (
    <CrudPage
      title="Students"
      subtitle="Manage student records and parent contact numbers."
      addLabel="+ Add Student"
      path="/students"
      filters={[
        { key: 'year', label: 'Year', options: years },
        { key: 'semester', label: 'Semester', options: sems },
        { key: 'section', label: 'Section', options: ['A', 'B', 'C'].map(x => ({ value: x, label: x })) },
      ]}
      actions={({ reload }) => <CsvButton onRows={upload(reload)} />}
      columns={[
        { label: 'Reg No', key: 'regNo' },
        { label: 'Name', render: s => <AvatarName name={s.name} /> },
        { label: 'Year', key: 'year' },
        { label: 'Sec', key: 'section' },
        { label: 'Sem', key: 'semester' },
        { label: 'Parent Phone', render: s => <span className={s.phoneValid ? '' : 'bad'}>{s.parentPhone}{!s.phoneValid && ' (invalid)'}</span> },
        ...(dept ? [{ label: 'Proctor', key: 'proctorName' }] : []),
      ]}
      fields={[
        { key: 'regNo', label: 'Reg no' },
        { key: 'name', label: 'Name' },
        { key: 'year', label: 'Year', options: years },
        { key: 'section', label: 'Section' },
        { key: 'semester', label: 'Semester', options: sems },
        { key: 'parentPhone', label: 'Parent phone', type: 'tel' },
        ...(dept ? [{ key: 'proctorId', label: 'Proctor', from: { url: '/proctors', label: 'name' } }] : []),
      ]}
    />
  );
}
