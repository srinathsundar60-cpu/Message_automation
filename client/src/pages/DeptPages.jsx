import { useState, useEffect } from 'react';
import { api, notify, qs, useApi } from '../api.js';
import CrudPage from '../CrudPage.jsx';
import { AvatarName, Page, Select, Table } from '../components.jsx';

export function DeptEdit() {
  const { data } = useApi('/department', null);
  const [f, setF] = useState(null);
  useEffect(() => { if (data) setF(data); }, [data]);
  if (!f) return null;
  const save = async e => { e.preventDefault(); try { await api('/department', { method: 'PUT', body: f }); notify('Saved'); } catch (err) { notify(err.message, 'error'); } };
  return (
    <Page title="Department" subtitle="Update department name and year-wise student counts.">
      <form className="card form narrow" onSubmit={save}>
        <label className="field"><span>Name</span><input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required /></label>
        {[1, 2, 3, 4].map(n => (
          <label key={n} className="field"><span>Year {n} students</span>
            <input type="number" min="0" value={f['y' + n]} onChange={e => setF({ ...f, ['y' + n]: e.target.value })} /></label>))}
        <button className="btn primary" style={{ justifyContent: 'center' }}>Save Changes</button>
      </form>
    </Page>
  );
}

export function Assign() {
  const [year, setYear] = useState(''); const [section, setSection] = useState(''); const [proctorId, setProctor] = useState('');
  const [sel, setSel] = useState([]);
  const { data: proctors } = useApi('/proctors');
  const { data: students, reload } = useApi('/students' + qs({ year, section }));
  const toggle = id => setSel(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  const go = async () => {
    try { const r = await api('/students/assign', { method: 'POST', body: { studentIds: sel, proctorId } }); notify(`${r.assigned} assigned`); setSel([]); reload(); }
    catch (e) { notify(e.message, 'error'); }
  };
  return (
    <Page
      title="Assign Proctor"
      subtitle="Bulk assign students to proctors in your department."
      actions={<>
        <Select value={proctorId} onChange={setProctor} blank="Select Proctor" options={proctors.map(p => ({ value: p.id, label: p.name }))} />
        <button className="btn primary" disabled={!sel.length || !proctorId} onClick={go}>Assign ({sel.length})</button>
      </>}
    >
      <div className="panel">
        <div className="panel-head">
          <div className="row wrap">
            <Select label="Year" value={year} onChange={setYear} blank="All" options={[1, 2, 3, 4].map(y => ({ value: y, label: 'Year ' + y }))} />
            <Select label="Section" value={section} onChange={setSection} blank="All" options={['A', 'B', 'C']} />
          </div>
          <div className="row">
            <button className="btn sm" onClick={() => setSel(students.map(s => s.id))}>Select All</button>
            <button className="btn sm" onClick={() => setSel([])}>Clear</button>
          </div>
        </div>
        <Table rows={students} cols={[
          { label: '', render: s => <input type="checkbox" checked={sel.includes(s.id)} onChange={() => toggle(s.id)} /> },
          { label: 'Reg No', key: 'regNo' },
          { label: 'Name', render: s => <AvatarName name={s.name} /> },
          { label: 'Year', key: 'year' },
          { label: 'Sec', key: 'section' },
          { label: 'Proctor', key: 'proctorName' },
        ]} />
      </div>
    </Page>
  );
}

export const Proctors = () => (
  <CrudPage
    title="Proctors"
    subtitle="Manage faculty proctors in your department."
    addLabel="+ Add Proctor"
    path="/proctors"
    columns={[
      { label: 'Name', render: r => <AvatarName name={r.name} /> },
      { label: 'Email', key: 'email' },
      { label: 'Phone', key: 'phone' },
      { label: 'Status', render: () => <span className="badge good">ACTIVE</span> },
    ]}
    fields={[
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'phone', label: 'Phone', type: 'tel' },
      { key: 'password', label: 'Password', hint: 'Blank = default', optional: true },
    ]}
  />
);

export const Subjects = () => (
  <CrudPage
    title="Subjects"
    subtitle="Manage year and semester subjects."
    addLabel="+ Add Subject"
    path="/subjects"
    filters={[{ key: 'year', label: 'Year', options: [1, 2, 3, 4].map(y => ({ value: y, label: 'Year ' + y })) }]}
    columns={[
      { label: 'Year', key: 'year' },
      { label: 'Sem', key: 'semester' },
      { label: 'Code', key: 'code' },
      { label: 'Subject', render: r => <b style={{ color: '#fff' }}>{r.name}</b> },
    ]}
    fields={[
      { key: 'year', label: 'Year', options: [1, 2, 3, 4].map(y => ({ value: y, label: 'Year ' + y })) },
      { key: 'semester', label: 'Semester', options: [1, 2, 3, 4, 5, 6, 7, 8].map(s => ({ value: s, label: 'Sem ' + s })) },
      { key: 'code', label: 'Code', optional: true },
      { key: 'name', label: 'Subject' },
    ]}
  />
);

export function Template() {
  const [text, setText] = useState('');
  useEffect(() => { api('/template').then(d => setText(d.text)); }, []);
  const save = async () => { try { await api('/template', { method: 'PUT', body: { text } }); notify('Saved'); } catch (e) { notify(e.message, 'error'); } };
  return (
    <Page title="Message Template" subtitle="Customize the SMS/WhatsApp message format sent to parents." actions={<button className="btn primary" onClick={save}>Save Template</button>}>
      <div className="panel">
        <textarea className="area" rows={5} value={text} onChange={e => setText(e.target.value)} />
        <div className="row wrap">
          <span className="muted" style={{ fontSize: 12 }}>Available placeholders:</span>
          {['{parent}', '{student}', '{regNo}', '{exam}', '{marks}', '{proctor}', '{department}'].map(t => <code key={t}>{t}</code>)}
        </div>
      </div>
    </Page>
  );
}
