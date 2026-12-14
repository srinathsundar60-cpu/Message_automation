import { useCallback, useEffect, useState } from 'react';

export async function api(path, { method = 'GET', body } = {}) {
  const t = localStorage.getItem('token');
  const r = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(t && { Authorization: 'Bearer ' + t }) },
    body: body && JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 && t) { localStorage.removeItem('token'); location.href = '/login'; }
    throw new Error(d.error || 'Something went wrong');
  }
  return d;
}

export const qs = o => {
  const s = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null)).toString();
  return s ? '?' + s : '';
};

// const { data, reload } = useApi('/students')   (pass null to skip)
export function useApi(path, initial = []) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(() => {
    if (!path) return Promise.resolve();
    setLoading(true);
    return api(path).then(setData).catch(e => notify(e.message, 'error')).finally(() => setLoading(false));
  }, [path]);
  useEffect(() => { reload(); }, [reload]);
  return { data, reload, loading };
}

// tiny toast bus
let push = () => {};
export const onNotify = fn => { push = fn; };
export const notify = (msg, type = 'ok') => push({ msg, type, id: Date.now() });
