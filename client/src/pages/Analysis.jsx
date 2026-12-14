import { useState } from 'react';
import { qs, useApi } from '../api.js';
import { Page, Select, Stat, Table, useYearSem } from '../components.jsx';

export default function Analysis() {
  const { data: all } = useApi('/students');
  const { data: meta } = useApi('/meta', { exams: [], pass: 50 });
  const { year, semester, bar } = useYearSem(all);
  const [exam, setExam] = useState(''); const [threshold, setThreshold] = useState(50);
  const { data } = useApi(year && semester ? '/analysis' + qs({ year, semester, exam }) : null, { entries: [], subjects: [], overall: {} });
  const o = data.overall;
  const low = data.entries.filter(e => e.marks < Number(threshold));
  return (
    <Page title="Analysis">
      <div className="row wrap">{bar}<Select label="Exam" value={exam} onChange={setExam} blank="Whole semester" options={meta.exams} /></div>
      <div className="stats">
        <Stat label="Students" value={o.students ?? 0} /><Stat label="Average" value={o.avg ?? 0} /><Stat label="Pass %" value={(o.passPct ?? 0) + '%'} /><Stat label="Topper" value={o.topper ?? '-'} />
      </div>
      <h3>By subject</h3>
      <Table rows={data.subjects} cols={[
        { label: 'Subject', key: 'subject' }, { label: 'Avg', key: 'avg' }, { label: 'High', key: 'high' }, { label: 'Low', key: 'low' },
        { label: 'Pass %', render: s => <div className="bar"><i style={{ width: s.passPct + '%' }} /><span>{s.passPct}%</span></div> }]} />
      <div className="row between wrap"><h3>Below threshold</h3>
        <label className="field"><span>Threshold</span><input type="number" className="short" value={threshold} onChange={e => setThreshold(e.target.value)} /></label></div>
      <Table rows={low} empty="None" cols={[{ label: 'Reg no', key: 'regNo' }, { label: 'Name', key: 'name' }, { label: 'Subject', key: 'subject' }, { label: 'Exam', key: 'exam' }, { label: 'Marks', render: e => <span className="bad">{e.marks}</span> }]} />
    </Page>
  );
}
