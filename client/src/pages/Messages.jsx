import { useState } from 'react';
import { api, notify, useApi } from '../api.js';
import { AvatarName, Page, Stat, Table } from '../components.jsx';

export default function Messages() {
  const { data, reload } = useApi('/messages');
  const [failedOnly, setFailedOnly] = useState(false);
  const resend = async m => { try { const r = await api(`/messages/${m.id}/resend`, { method: 'POST' }); notify(r.status === 'sent' ? 'Sent' : 'Failed', r.status === 'sent' ? 'ok' : 'error'); reload(); } catch (e) { notify(e.message, 'error'); } };
  const resendAll = async () => { for (const m of data.filter(x => x.status === 'failed')) await api(`/messages/${m.id}/resend`, { method: 'POST' }).catch(() => {}); reload(); };
  const failed = data.filter(m => m.status === 'failed').length;
  const rows = failedOnly ? data.filter(m => m.status === 'failed') : data;

  return (
    <Page
      title="Message Audit Log"
      subtitle="Track parent message deliveries and retry failed sends."
      actions={<>
        <label className="check"><input type="checkbox" checked={failedOnly} onChange={e => setFailedOnly(e.target.checked)} /> Failed only</label>
        <button className="btn primary" disabled={!failed} onClick={resendAll}>Resend Failed</button>
      </>}
    >
      <div className="stats">
        <Stat label="Total" value={data.length} icon="message" />
        <Stat label="Delivered" value={data.length - failed} icon="check" />
        <Stat label="Failed" value={failed} icon="alert" />
      </div>
      <div className="panel">
        <Table rows={rows} cols={[
          { label: 'Time', render: m => new Date(m.time).toLocaleString() },
          { label: 'Student', render: m => <AvatarName name={m.studentName} /> },
          { label: 'Parent Phone', key: 'phone' },
          { label: 'Exam', key: 'exam' },
          { label: 'Status', render: m => <span className={'badge ' + m.status}>{m.status}</span> },
          { label: 'Actions', render: m => <button className="btn sm" onClick={() => resend(m)}>Resend</button> },
        ]} />
      </div>
    </Page>
  );
}
