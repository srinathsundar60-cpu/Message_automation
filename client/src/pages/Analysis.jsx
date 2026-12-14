import { useState } from 'react';
import { qs, useApi } from '../api.js';
import { AvatarName, Page, Select, Stat, Table, useYearSem } from '../components.jsx';

export default function Analysis() {
  const { data: all } = useApi('/students');
  const { data: meta } = useApi('/meta', { exams: [], pass: 50 });
  const { year, semester, bar } = useYearSem(all);
  const [exam, setExam] = useState(''); const [threshold, setThreshold] = useState(50);
  const { data } = useApi(year && semester ? '/analysis' + qs({ year, semester, exam }) : null, { entries: [], subjects: [], overall: {} });
  const o = data.overall;
  const low = data.entries.filter(e => e.marks < Number(threshold));

  return (
    <Page title="Analysis" subtitle="Subject-wise performance, pass percentages, and low-score alerts.">
      <div className="row wrap">{bar}<Select label="Exam" value={exam} onChange={setExam} blank="Whole semester" options={meta.exams} /></div>
      <div className="stats">
        <Stat label="Students" value={o.students ?? 0} icon="users" />
        <Stat label="Average" value={o.avg ?? 0} icon="chart" />
        <Stat label="Pass %" value={(o.passPct ?? 0) + '%'} icon="check" />
        <Stat label="Topper" value={o.topper ?? '-'} icon="user" />
      </div>

      <div className="panel">
        <div className="panel-title">By Subject</div>
        <Table rows={data.subjects} cols={[
          { label: 'Subject', render: s => <b style={{ color: '#fff' }}>{s.subject}</b> },
          { label: 'Avg', key: 'avg' },
          { label: 'High', key: 'high' },
          { label: 'Low', key: 'low' },
          { label: 'Pass %', render: s => <div className="bar"><i style={{ width: s.passPct + '%' }} /><span>{s.passPct}%</span></div> },
        ]} />
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Below Threshold</div>
          <label className="field"><span>Threshold</span><input type="number" className="short" value={threshold} onChange={e => setThreshold(e.target.value)} /></label>
        </div>
        <Table rows={low} empty="No students below threshold." cols={[
          { label: 'Reg No', key: 'regNo' },
          { label: 'Name', render: e => <AvatarName name={e.name} /> },
          { label: 'Subject', key: 'subject' },
          { label: 'Exam', key: 'exam' },
          { label: 'Marks', render: e => <span className="badge bad">{e.marks}</span> },
        ]} />
      </div>
    </Page>
  );
}
