import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, notify, useApi } from '../api.js';
import { AvatarName, Page, Select, Table, useYearSem } from '../components.jsx';

export default function Send() {
  const { data: all } = useApi('/students');
  const { data: meta } = useApi('/meta', { exams: [] });
  const { year, semester, bar } = useYearSem(all);
  const [exam, setExam] = useState(''); const [template, setTemplate] = useState('');
  const [items, setItems] = useState([]); const [sel, setSel] = useState([]); const [busy, setBusy] = useState(false);
  const ex = exam || meta.exams[0] || '';
  useEffect(() => { api('/template').then(d => setTemplate(d.text)); }, []);
  useEffect(() => { setItems([]); setSel([]); }, [year, semester, ex]);

  const body = extra => ({ year, semester, exam: ex, template, ...extra });
  const preview = async () => {
    try { const d = await api('/messages/preview', { method: 'POST', body: body() }); setItems(d); setSel(d.filter(i => i.ready).map(i => i.studentId)); }
    catch (e) { notify(e.message, 'error'); }
  };
  const send = async () => {
    setBusy(true);
    try { const r = await api('/messages/send', { method: 'POST', body: body({ studentIds: sel }) }); notify(`Sent ${r.sent}, failed ${r.failed}`, r.failed ? 'error' : 'ok'); setItems([]); setSel([]); }
    catch (e) { notify(e.message, 'error'); } finally { setBusy(false); }
  };
  const toggle = id => setSel(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));

  return (
    <Page
      title="Send Message"
      subtitle="Preview and dispatch internal marks updates to parents."
      actions={<><button className="btn" onClick={preview}>Preview</button><button className="btn primary" disabled={!sel.length || busy} onClick={send}>Send ({sel.length})</button></>}
    >
      <div className="panel">
        <div className="row wrap">{bar}<Select label="Exam" value={ex} onChange={setExam} options={meta.exams} /></div>
        <label className="field"><span>Template (editable)</span><textarea className="area" rows={3} value={template} onChange={e => setTemplate(e.target.value)} /></label>
        {items.length > 0 && (
          <Table rows={items} cols={[
            { label: '', render: i => <input type="checkbox" disabled={!i.ready} checked={sel.includes(i.studentId)} onChange={() => toggle(i.studentId)} /> },
            { label: 'Name', render: i => <AvatarName name={i.name} /> },
            { label: 'Parent Phone', key: 'phone' },
            { label: 'Message', render: i => (i.text || <span className="muted">No marks</span>) },
          ]} />
        )}
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>Delivery results appear in <Link to="/messages" className="accent-text" style={{ textDecoration: 'none', fontWeight: 600 }}>Audit Log</Link>.</p>
      </div>
    </Page>
  );
}
