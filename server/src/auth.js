const jwt = require('jsonwebtoken');
const db = require('./db');
const { JWT_SECRET } = require('./config');

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(e => res.status(500).json({ error: e.message }));
const sign = u => jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: '8h' });
const pub = ({ password, ...u }) => u;

const auth = async (req, res, next) => {
  try {
    const { id } = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), JWT_SECRET);
    const u = await db.users.get(id);
    if (!u) throw new Error();
    req.user = u; next();
  } catch { res.status(401).json({ error: 'Please log in' }); }
};
const role = (...r) => (req, res, next) => r.includes(req.user.role) ? next() : res.status(403).json({ error: 'Not allowed' });

const log = (u, action) => db.logs.create({
  time: new Date().toISOString(), userId: u.id, userName: u.name, role: u.role, departmentId: u.departmentId || null, action,
});
// Automatically logs every successful create / update / delete.
const audit = (req, res, next) => {
  if (req.method !== 'GET') res.on('finish', () => {
    if (res.statusCode < 400) log(req.user, `${{ POST: 'Create', PUT: 'Update', DELETE: 'Delete' }[req.method] || req.method} ${req.originalUrl.split('?')[0].replace('/api/', '')}`);
  });
  next();
};
module.exports = { wrap, sign, pub, auth, role, log, audit };
