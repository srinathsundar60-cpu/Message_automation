import { useEffect, useMemo, useState } from 'react';
import { onNotify } from './api.js';
import { Icon } from './icons.jsx';

export function Toast() {
  const [t, setT] = useState(null);
  useEffect(() => { onNotify(x => { setT(x); setTimeout(() => setT(c => (c && c.id === x.id ? null : c)), 3500); }); }, []);
  if (!t) return null;
  return (
    <div className={'toast ' + t.type}>
      {t.type !== 'error' && <Icon.check />}
      <span>{t.msg}</span>
    </div>
  );
}

export const Modal = ({ title, onClose, children }) => (
  <div className="overlay" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <div className="row between"><h3>{title}</h3><button className="btn ghost" onClick={onClose}>✕</button></div>
      {children}
    </div>
  </div>
);

export const Select = ({ label, value, onChange, options, blank }) => (
  <label className="field">
    {label && <span>{label}</span>}
    <select value={value ?? ''} onChange={e => onChange(e.target.value)}>
      {blank !== undefined && <option value="">{blank}</option>}
      {options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
    </select>
  </label>
);

export const Page = ({ title, subtitle, actions, children }) => (
  <div className="page">
    <div className="page-head">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <div className="page-sub">{subtitle}</div>}
      </div>
      {actions && <div className="row wrap">{actions}</div>}
    </div>
    {children}
  </div>
);

export const Table = ({ cols, rows, empty = 'No data found.' }) => (
  <div className="tablewrap">
    <table>
      <thead><tr>{cols.map(c => <th key={c.label}>{c.label}</th>)}</tr></thead>
      <tbody>
        {rows.length === 0 && <tr><td colSpan={cols.length} className="muted center">{empty}</td></tr>}
        {rows.map((r, i) => <tr key={r.id ?? i}>{cols.map(c => <td key={c.label}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>)}
      </tbody>
    </table>
  </div>
);

export const Stat = ({ label, value, icon = 'dashboard' }) => {
  const Ico = Icon[icon] || Icon.dashboard;
  return (
    <div className="stat">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-val">{value}</div>
      </div>
      <div className="stat-icon"><Ico /></div>
    </div>
  );
};

export const AvatarName = ({ name = '' }) => (
  <div className="row">
    <div className="avatar sm">{(name || '?')[0].toUpperCase()}</div>
    <span style={{ fontWeight: 500, color: '#fff' }}>{name}</span>
  </div>
);

// ---- CSV ----
export function parseCsv(t) {
  const rows = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { r.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.some(x => x.trim())) rows.push(r); r = []; }
    else c += ch;
  }
  r.push(c); if (r.some(x => x.trim())) rows.push(r);
  const [h = [], ...b] = rows;
  return b.map(x => Object.fromEntries(h.map((k, i) => [k.trim(), (x[i] || '').trim()])));
}
export const pick = (row, key) => { const k = Object.keys(row).find(x => x.toLowerCase().replace(/[^a-z]/g, '') === key); return k ? row[k] : ''; };

export const CsvButton = ({ onRows, label = 'Upload CSV' }) => (
  <label className="btn">
    {label}
    <input type="file" accept=".csv" hidden onChange={async e => {
      const f = e.target.files[0]; e.target.value = '';
      if (f) onRows(parseCsv(await f.text()));
    }} />
  </label>
);

// ---- year / semester picker built from the proctor's own students ----
export function useYearSem(students) {
  const years = useMemo(() => [...new Set(students.map(s => s.year))].sort(), [students]);
  const [year, setYear] = useState('');
  const y = year || String(years[0] || '');
  const sems = useMemo(() => [...new Set(students.filter(s => String(s.year) === y).map(s => s.semester))].sort(), [students, y]);
  const [sem, setSem] = useState('');
  const s = sems.map(String).includes(sem) ? sem : String(sems[0] || '');
  const bar = (
    <>
      <Select label="Year" value={y} onChange={v => { setYear(v); setSem(''); }} options={years.map(x => ({ value: x, label: 'Year ' + x }))} />
      <Select label="Semester" value={s} onChange={setSem} options={sems.map(x => ({ value: x, label: 'Sem ' + x }))} />
    </>
  );
  return { year: y, semester: s, bar, list: students.filter(x => String(x.year) === y && String(x.semester) === s) };
}
