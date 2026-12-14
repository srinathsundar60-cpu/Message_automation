import { useEffect, useState } from 'react';
import { api, qs, useApi, notify } from './api.js';
import { Modal, Page, Select, Table } from './components.jsx';

// Reusable list + add/edit/delete page.
// fields: {key,label,type?,options?,from?:{url,label},required?,hint?}
export default function CrudPage({ title, path, columns, fields, filters = [], actions, defaults = {}, onChange }) {
  const [fv, setFv] = useState({});
  const { data, reload } = useApi(path + qs(fv));
  const [form, setForm] = useState(null);
  const [opts, setOpts] = useState({});

  useEffect(() => {
    fields.filter(f => f.from).forEach(f => api(f.from.url).then(d => setOpts(o => ({ ...o, [f.key]: d.map(x => ({ value: x.id, label: x[f.from.label] })) }))));
  }, []);

  const save = async e => {
    e.preventDefault();
    try {
      await api(form.id ? `${path}/${form.id}` : path, { method: form.id ? 'PUT' : 'POST', body: form });
      notify('Saved'); setForm(null); reload(); onChange?.();
    } catch (err) { notify(err.message, 'error'); }
  };
  const del = async r => {
    if (!confirm('Delete this record?')) return;
    try { await api(`${path}/${r.id}`, { method: 'DELETE' }); notify('Deleted'); reload(); onChange?.(); } catch (err) { notify(err.message, 'error'); }
  };

  const cols = [...columns, { label: '', render: r => (
    <div className="row">
      <button className="btn sm" onClick={() => setForm({ ...r })}>Edit</button>
      <button className="btn sm danger" onClick={() => del(r)}>Delete</button>
    </div>) }];

  return (
    <Page title={title} actions={<>{actions?.({ reload, rows: data })}<button className="btn primary" onClick={() => setForm({ ...defaults })}>+ Add</button></>}>
      {filters.length > 0 && <div className="row wrap">{filters.map(f => (
        <Select key={f.key} label={f.label} value={fv[f.key]} blank="All" options={f.options} onChange={v => setFv({ ...fv, [f.key]: v })} />))}</div>}
      <Table cols={cols} rows={data} />
      {form && (
        <Modal title={form.id ? 'Edit' : 'Add'} onClose={() => setForm(null)}>
          <form onSubmit={save} className="form">
            {fields.map(f => (f.options || f.from) ? (
              <Select key={f.key} label={f.label} value={form[f.key]} blank="Select" options={f.options || opts[f.key] || []} onChange={v => setForm({ ...form, [f.key]: v })} />
            ) : (
              <label key={f.key} className="field"><span>{f.label}</span>
                <input type={f.type || 'text'} value={form[f.key] ?? ''} placeholder={f.hint} required={f.required !== false && !f.optional}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })} /></label>
            ))}
            <button className="btn primary">Save</button>
          </form>
        </Modal>
      )}
    </Page>
  );
}
