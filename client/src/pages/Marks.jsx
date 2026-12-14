import { useEffect, useState } from 'react';
import { api, notify, qs, useApi } from '../api.js';
import { AvatarName, CsvButton, Page, Select, Table, pick, useYearSem } from '../components.jsx';

export default function Marks() {
  const { data: all } = useApi('/students');
  const { data: meta } = useApi('/meta', { exams: [], pass: 50 });
  const { year, semester, bar, list } = useYearSem(all);
  const { data: subjects } = useApi(year && semester ? '/subjects' + qs({ year, semester }) : null);
  const [exam, setExam] = useState(''); const [subjectId, setSubject] = useState('');
  const [vals, setVals] = useState({}); const [threshold, setThreshold] = useState(meta.pass || 50); const [onlyLow, setOnlyLow] = useState(false);
  const ex = exam || meta.exams[0] || ''; const sub = subjects.some(s => s.id === subjectId) ? subjectId : subjects[0]?.id || '';
  const { data: saved, reload } = useApi(ex && sub ? '/marks' + qs({ subjectId: sub, exam: ex }) : null);

  useEffect(() => { setVals(Object.fromEntries(saved.map(m => [m.studentId, String(m.marks)]))); }, [saved, sub, ex]);

  const importCsv = rows => {
    const next = { ...vals }; let n = 0;
    rows.forEach(r => { const s = list.find(x => x.regNo === pick(r, 'regno')); if (s) { next[s.id] = pick(r, 'marks'); n++; } });
    setVals(next); notify(`${n} of ${rows.length} rows matched. Click Save.`);
  };
  const save = async () => {
    try {
      const r = await api('/marks/bulk', { method: 'POST', body: { subjectId: sub, exam: ex, rows: list.map(s => ({ studentId: s.id, marks: vals[s.id] ?? '' })) } });
      notify(`Saved ${r.saved}, cleared ${r.cleared}`); reload();
    } catch (e) { notify(e.message, 'error'); }
  };
  const low = s => vals[s.id] !== undefined && vals[s.id] !== '' && Number(vals[s.id]) < Number(threshold);
  const rows = onlyLow ? list.filter(low) : list;

  return (
    <Page
      title="Enter Marks"
      subtitle="Record or import internal assessment marks for your wards."
      actions={<><CsvButton onRows={importCsv} /><button className="btn primary" onClick={save}>Save Marks</button></>}
    >
      <div className="panel">
        <div className="row wrap">
          {bar}
          <Select label="Exam" value={ex} onChange={setExam} options={meta.exams} />
          <Select label="Subject" value={sub} onChange={setSubject} options={subjects.map(s => ({ value: s.id, label: s.name }))} />
          <label className="field"><span>Threshold</span><input type="number" className="short" value={threshold} onChange={e => setThreshold(e.target.value)} /></label>
          <label className="check" style={{ paddingTop: 18 }}><input type="checkbox" checked={onlyLow} onChange={e => setOnlyLow(e.target.checked)} /> Below only</label>
        </div>
        <Table rows={rows} empty="No students" cols={[
          { label: 'Reg No', key: 'regNo' },
          { label: 'Name', render: s => <AvatarName name={s.name} /> },
          { label: 'Marks', render: s => <input type="number" min="0" max={meta.max} className={'short ' + (low(s) ? 'bad-input' : '')} value={vals[s.id] ?? ''} onChange={e => setVals({ ...vals, [s.id]: e.target.value })} /> },
          { label: 'Actions', render: s => <button className="btn sm" onClick={() => setVals({ ...vals, [s.id]: '' })}>Clear</button> },
        ]} />
        <p className="muted" style={{ margin: 0, fontSize: 12 }}>CSV columns: <code>regNo</code>, <code>marks</code></p>
      </div>
    </Page>
  );
}
