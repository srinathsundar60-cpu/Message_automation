const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('./db');
const C = require('./config');
const crud = require('./crud');
const { wrap, sign, pub, auth, role, log, audit } = require('./auth');
const { sendToParent } = require('./messageService');

const api = express.Router();
const same = (a, b) => String(a) === String(b);
const phoneOk = p => C.PHONE_REGEX.test(String(p || '').replace(/\s/g, ''));
const norm = r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k.toLowerCase().replace(/[^a-z]/g, ''), v]));

// ---------- Auth ----------
api.post('/auth/login', wrap(async (req, res) => {
  const { email = '', password = '' } = req.body;
  const [u] = await db.users.all(x => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u || !bcrypt.compareSync(password, u.password)) return res.status(401).json({ error: 'Wrong email or password' });
  await log(u, 'Login');
  res.json({ token: sign(u), user: pub(u) });
}));

api.use(auth, audit);
api.get('/auth/me', (req, res) => res.json(pub(req.user)));
api.put('/auth/me', wrap(async (req, res) => {
  const { name, phone, photo } = req.body;
  res.json(pub(await db.users.update(req.user.id, { name, phone, photo })));
}));
api.get('/meta', (req, res) => res.json({ exams: C.EXAMS, max: C.MAX_MARK, pass: C.PASS_MARK, template: C.DEFAULT_TEMPLATE }));

// ---------- Users (admins / dept admins / proctors) ----------
const userCrud = (r, getFixed, scope) => crud('users', {
  scope: (req, x) => x.role === r && scope(req, x),
  fixed: req => ({ role: r, ...getFixed(req) }),
  out: pub,
  prep: (b, isNew) => {
    const rest = {
      name: b.name,
      email: b.email,
      phone: b.phone || null,
      role: b.role,
      departmentId: b.departmentId || null,
    };
    if (b.password) rest.password = bcrypt.hashSync(b.password, 8);
    else if (isNew) rest.password = bcrypt.hashSync(C.DEFAULT_PASSWORD, 8);
    return rest;
  },
  validate: async (b, req, id) => {
    if (!b.name || !b.email) return 'Name and email are required';
    if ((await db.users.all(x => x.email.toLowerCase() === b.email.toLowerCase() && x.id !== id)).length) return 'Email already exists';
    if (r === 'dept' && !(await db.departments.get(b.departmentId))) return 'Choose a department';
    return null;
  },
});
api.use('/admins', role('admin'), userCrud('admin', () => ({ departmentId: null }), () => true));
api.use('/dept-admins', role('admin'), userCrud('dept', () => ({}), () => true));
api.use('/proctors', role('dept'), userCrud('proctor', req => ({ departmentId: req.user.departmentId }), (req, x) => same(x.departmentId, req.user.departmentId)));

// ---------- Departments ----------
api.get('/departments', role('admin'), wrap(async (req, res) => {
  const deps = await db.departments.all();
  res.json(await Promise.all(deps.map(async d => ({
    ...d,
    proctorCount: (await db.users.all(u => u.role === 'proctor' && same(u.departmentId, d.id))).length,
    studentCount: (await db.students.all(s => same(s.departmentId, d.id))).length,
  }))));
}));
const depCrud = crud('departments', {
  prep: b => ({ name: b.name, y1: +b.y1 || 0, y2: +b.y2 || 0, y3: +b.y3 || 0, y4: +b.y4 || 0 }),
  validate: async b => (b.name ? null : 'Name is required'),
  beforeDelete: async d => ((await db.users.all(u => same(u.departmentId, d.id))).length ? 'Remove its users first' : null),
});
api.use('/departments', role('admin'), depCrud);

api.get('/department', role('dept'), wrap(async (req, res) => res.json(await db.departments.get(req.user.departmentId))));
api.put('/department', role('dept'), wrap(async (req, res) => {
  const { name, y1, y2, y3, y4 } = req.body;
  res.json(await db.departments.update(req.user.departmentId, { name, y1: +y1 || 0, y2: +y2 || 0, y3: +y3 || 0, y4: +y4 || 0 }));
}));

// ---------- Students ----------
const studentScope = (req, x) => req.user.role === 'dept' ? same(x.departmentId, req.user.departmentId) : same(x.proctorId, req.user.id);
const studentFixed = req => req.user.role === 'dept'
  ? { departmentId: req.user.departmentId }
  : { departmentId: req.user.departmentId, proctorId: req.user.id };
const studentPrep = b => ({
  ...(b.departmentId !== undefined && { departmentId: b.departmentId }),
  ...(b.proctorId !== undefined && { proctorId: b.proctorId || null }),
  name: b.name,
  regNo: b.regNo,
  year: +b.year,
  section: b.section,
  semester: +b.semester,
  parentPhone: String(b.parentPhone || '').replace(/\s/g, ''),
});
const studentErr = b => {
  if (!b.name || !b.regNo || !b.section || !b.year || !b.semester) return 'Fill all fields';
  if (!phoneOk(b.parentPhone)) return 'Parent number is not valid';
  return null;
};

api.post('/students/upload', role('dept', 'proctor'), wrap(async (req, res) => {
  const out = { added: 0, updated: 0, rejected: [] };
  for (const [i, raw] of (req.body.rows || []).entries()) {
    const r = norm(raw);
    const b = studentPrep({ name: r.name, regNo: r.regno, year: r.year, section: r.section, semester: r.semester, parentPhone: r.parentphone || r.phone });
    const err = studentErr(b);
    if (err) { out.rejected.push({ row: i + 2, reason: err }); continue; }
    const [ex] = await db.students.all(s => same(s.departmentId, req.user.departmentId) && s.regNo === b.regNo);
    if (ex && !studentScope(req, ex)) { out.rejected.push({ row: i + 2, reason: 'Belongs to another proctor' }); continue; }
    if (ex) { await db.students.update(ex.id, b); out.updated++; }
    else { await db.students.create({ proctorId: null, ...b, ...studentFixed(req) }); out.added++; }
  }
  res.json(out);
}));

api.post('/students/assign', role('dept'), wrap(async (req, res) => {
  const { studentIds = [], proctorId } = req.body;
  const p = await db.users.get(proctorId);
  if (!p || p.role !== 'proctor' || !same(p.departmentId, req.user.departmentId)) return res.status(400).json({ error: 'Choose a proctor' });
  let n = 0;
  for (const id of studentIds) {
    const s = await db.students.get(id);
    if (s && same(s.departmentId, req.user.departmentId)) { await db.students.update(id, { proctorId }); n++; }
  }
  res.json({ assigned: n });
}));

api.use('/students', role('dept', 'proctor'), crud('students', {
  scope: studentScope, fixed: studentFixed, prep: studentPrep,
  validate: async (b, req, id) => {
    const e = studentErr(b); if (e) return e;
    if ((await db.students.all(s => s.id !== id && same(s.departmentId, b.departmentId) && s.regNo === b.regNo)).length) return 'Reg no already exists';
    return null;
  },
  decorate: async rows => {
    const ps = await db.users.all(u => u.role === 'proctor');
    return rows.map(s => ({ ...s, phoneValid: phoneOk(s.parentPhone), proctorName: ps.find(p => same(p.id, s.proctorId))?.name || '-' }));
  },
}));

// ---------- Subjects ----------
api.use('/subjects', role('dept', 'proctor'), crud('subjects', {
  scope: (req, x) => same(x.departmentId, req.user.departmentId),
  fixed: req => ({ departmentId: req.user.departmentId }),
  prep: b => ({ departmentId: b.departmentId, year: +b.year, semester: +b.semester, name: b.name, code: b.code || null }),
  validate: async b => (b.name && b.year && b.semester ? null : 'Fill all fields'),
}));

// ---------- Template ----------
api.get('/template', role('dept', 'proctor'), wrap(async (req, res) => {
  const [t] = await db.templates.all(x => same(x.departmentId, req.user.departmentId));
  res.json({ text: t ? t.text : C.DEFAULT_TEMPLATE });
}));
api.put('/template', role('dept'), wrap(async (req, res) => {
  const [t] = await db.templates.all(x => same(x.departmentId, req.user.departmentId));
  if (t) await db.templates.update(t.id, { text: req.body.text });
  else await db.templates.create({ departmentId: req.user.departmentId, text: req.body.text });
  res.json({ ok: true });
}));

// ---------- Marks (proctor) ----------
const myStudents = req => db.students.all(s => same(s.proctorId, req.user.id));
api.get('/marks', role('proctor'), wrap(async (req, res) => {
  const { subjectId, exam } = req.query;
  const ids = (await myStudents(req)).map(s => s.id);
  res.json(await db.marks.all(m => ids.includes(m.studentId) && same(m.subjectId, subjectId) && m.exam === exam));
}));
api.post('/marks/bulk', role('proctor'), wrap(async (req, res) => {
  const { subjectId, exam, rows = [] } = req.body;
  if (!C.EXAMS.includes(exam) || !(await db.subjects.get(subjectId))) return res.status(400).json({ error: 'Choose exam and subject' });
  const ids = (await myStudents(req)).map(s => s.id);
  let saved = 0, cleared = 0;
  for (const { studentId, marks } of rows) {
    if (!ids.includes(studentId)) continue;
    const [ex] = await db.marks.all(m => same(m.studentId, studentId) && same(m.subjectId, subjectId) && m.exam === exam);
    if (marks === '' || marks == null) { if (ex) { await db.marks.remove(ex.id); cleared++; } continue; }
    const v = Number(marks);
    if (isNaN(v) || v < 0 || v > C.MAX_MARK) return res.status(400).json({ error: `Marks must be 0-${C.MAX_MARK}` });
    if (ex) await db.marks.update(ex.id, { marks: v }); else await db.marks.create({ studentId, subjectId, exam, marks: v });
    saved++;
  }
  res.json({ saved, cleared });
}));

// ---------- Analysis (proctor) ----------
api.get('/analysis', role('proctor'), wrap(async (req, res) => {
  const { year, semester, exam } = req.query;
  const studs = (await myStudents(req)).filter(s => same(s.year, year) && same(s.semester, semester));
  const subs = await db.subjects.all(s => same(s.departmentId, req.user.departmentId) && same(s.year, year) && same(s.semester, semester));
  const marks = await db.marks.all(m => studs.some(s => s.id === m.studentId) && subs.some(s => s.id === m.subjectId) && (!exam || m.exam === exam));
  const entries = marks.map(m => {
    const s = studs.find(x => x.id === m.studentId), sub = subs.find(x => x.id === m.subjectId);
    return { studentId: s.id, name: s.name, regNo: s.regNo, subjectId: sub.id, subject: sub.name, exam: m.exam, marks: m.marks };
  });
  const stat = list => ({
    count: list.length,
    avg: list.length ? +(list.reduce((a, b) => a + b.marks, 0) / list.length).toFixed(1) : 0,
    high: list.length ? Math.max(...list.map(x => x.marks)) : 0,
    low: list.length ? Math.min(...list.map(x => x.marks)) : 0,
    passPct: list.length ? Math.round(100 * list.filter(x => x.marks >= C.PASS_MARK).length / list.length) : 0,
  });
  const bySub = subs.map(s => ({ subject: s.name, ...stat(entries.filter(e => e.subjectId === s.id)) }));
  const perStudent = studs.map(s => {
    const l = entries.filter(e => e.studentId === s.id);
    return { name: s.name, regNo: s.regNo, avg: l.length ? l.reduce((a, b) => a + b.marks, 0) / l.length : null };
  }).filter(x => x.avg != null).sort((a, b) => b.avg - a.avg);
  res.json({ entries, subjects: bySub, overall: { students: studs.length, ...stat(entries), topper: perStudent[0] ? `${perStudent[0].name} (${perStudent[0].avg.toFixed(1)})` : '-' } });
}));

// ---------- Messages (proctor) ----------
const render = (t, c) => t.replace(/\{(\w+)\}/g, (m, k) => (c[k] ?? m));
async function build(req) {
  const { year, semester, exam, template, studentIds } = req.body;
  const dep = await db.departments.get(req.user.departmentId);
  const studs = (await myStudents(req)).filter(s => same(s.year, year) && same(s.semester, semester) && (!studentIds || studentIds.includes(s.id)));
  const subs = await db.subjects.all(s => same(s.departmentId, req.user.departmentId) && same(s.year, year) && same(s.semester, semester));
  const marks = await db.marks.all(m => m.exam === exam);
  return studs.map(s => {
    const parts = subs.map(sub => { const m = marks.find(x => x.studentId === s.id && x.subjectId === sub.id); return m ? `${sub.name}: ${m.marks}` : null; }).filter(Boolean);
    return {
      studentId: s.id, name: s.name, regNo: s.regNo, phone: s.parentPhone, ready: parts.length > 0 && phoneOk(s.parentPhone),
      text: parts.length ? render(template, { parent: 'Parent', student: s.name, regNo: s.regNo, exam, marks: parts.join(', '), proctor: req.user.name, department: dep?.name || '' }) : '',
    };
  });
}
api.post('/messages/preview', role('proctor'), wrap(async (req, res) => res.json(await build(req))));
api.post('/messages/send', role('proctor'), wrap(async (req, res) => {
  const items = (await build(req)).filter(i => i.ready);
  let sent = 0, failed = 0;
  for (const i of items) {
    const r = await sendToParent(i.phone, i.text);
    await db.messages.create({
      proctorId: req.user.id, departmentId: req.user.departmentId, studentId: i.studentId, studentName: i.name, phone: i.phone,
      text: i.text, exam: req.body.exam, status: r.ok ? 'sent' : 'failed', error: r.error || null, time: new Date().toISOString(),
    });
    r.ok ? sent++ : failed++;
  }
  res.json({ sent, failed });
}));
api.get('/messages', role('proctor'), wrap(async (req, res) =>
  res.json((await db.messages.all(m => same(m.proctorId, req.user.id))).sort((a, b) => b.time.localeCompare(a.time)))));
api.post('/messages/:id/resend', role('proctor'), wrap(async (req, res) => {
  const m = await db.messages.get(req.params.id);
  if (!m || !same(m.proctorId, req.user.id)) return res.status(404).json({ error: 'Not found' });
  const r = await sendToParent(m.phone, m.text);
  res.json(await db.messages.update(m.id, { status: r.ok ? 'sent' : 'failed', error: r.error || null, time: new Date().toISOString() }));
}));

// ---------- Logs & stats ----------
api.get('/logs', role('admin', 'dept'), wrap(async (req, res) => {
  const { departmentId } = req.query;
  const rows = await db.logs.all(l => req.user.role === 'admin' ? (!departmentId || same(l.departmentId, departmentId)) : (l.role === 'proctor' && same(l.departmentId, req.user.departmentId)));
  const deps = await db.departments.all();
  res.json(rows.sort((a, b) => b.time.localeCompare(a.time)).slice(0, 300).map(l => ({ ...l, department: deps.find(d => same(d.id, l.departmentId))?.name || '-' })));
}));

api.get('/stats', wrap(async (req, res) => {
  const u = req.user; let cards = [];
  if (u.role === 'admin') cards = [
    ['Departments', (await db.departments.all()).length],
    ['Dept admins', (await db.users.all(x => x.role === 'dept')).length],
    ['Proctors', (await db.users.all(x => x.role === 'proctor')).length],
    ['Students', (await db.students.all()).length]];
  if (u.role === 'dept') {
    const ss = await db.students.all(s => same(s.departmentId, u.departmentId));
    cards = [['Students', ss.length], ['Proctors', (await db.users.all(x => x.role === 'proctor' && same(x.departmentId, u.departmentId))).length],
      ['Unassigned', ss.filter(s => !s.proctorId).length], ['Invalid numbers', ss.filter(s => !phoneOk(s.parentPhone)).length]];
  }
  if (u.role === 'proctor') {
    const ms = await db.messages.all(m => same(m.proctorId, u.id));
    cards = [['Wards', (await myStudents(req)).length], ['Sent', ms.filter(m => m.status === 'sent').length], ['Failed', ms.filter(m => m.status === 'failed').length]];
  }
  res.json(cards.map(([label, value]) => ({ label, value })));
}));

module.exports = api;
