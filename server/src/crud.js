const express = require('express');
const db = require('./db');
const { wrap } = require('./auth');

// Generic CRUD router. Options:
// scope(req,row) -> bool   rows the user may touch
// fixed(req)     -> obj    values forced on create/update (e.g. departmentId)
// prep(body,isNew) -> obj  clean / transform body
// validate(body,req,id) -> string|null   error message
// out(row) -> row          shape a single row    decorate(rows) -> rows (async, lists)
module.exports = (col, o = {}) => {
  const { scope = () => true, fixed = () => ({}), prep = b => b, validate = async () => null, out = r => r, decorate = async r => r } = o;
  const r = express.Router();

  r.get('/', wrap(async (req, res) => {
    const q = Object.entries(req.query);
    const rows = await db[col].all(x => scope(req, x) && q.every(([k, v]) => !v || String(x[k]) === v));
    res.json(await decorate(rows.map(out), req));
  }));

  r.post('/', wrap(async (req, res) => {
    const { id, ...b } = req.body;
    const body = prep({ ...b, ...fixed(req) }, true);
    const err = await validate(body, req);
    if (err) return res.status(400).json({ error: err });
    res.json(out(await db[col].create(body)));
  }));

  r.put('/:id', wrap(async (req, res) => {
    const cur = await db[col].get(req.params.id);
    if (!cur || !scope(req, cur)) return res.status(404).json({ error: 'Not found' });
    const { id, ...b } = req.body;
    const body = prep({ ...b, ...fixed(req) }, false);
    const err = await validate({ ...cur, ...body }, req, cur.id);
    if (err) return res.status(400).json({ error: err });
    res.json(out(await db[col].update(cur.id, body)));
  }));

  r.delete('/:id', wrap(async (req, res) => {
    const cur = await db[col].get(req.params.id);
    if (!cur || !scope(req, cur)) return res.status(404).json({ error: 'Not found' });
    if (o.beforeDelete) { const err = await o.beforeDelete(cur); if (err) return res.status(400).json({ error: err }); }
    await db[col].remove(cur.id);
    res.json({ ok: true });
  }));
  return r;
};
