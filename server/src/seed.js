require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');
const C = require('./config');

async function seed() {
  const existingUsers = await db.users.all();
  if (existingUsers.length > 0) {
    console.log('Database already has users; skipping seed.');
    return;
  }

  const h = p => bcrypt.hashSync(p, 8);
  const cse = await db.departments.create({ name: 'Computer Science', y1: 120, y2: 118, y3: 115, y4: 110 });
  const ece = await db.departments.create({ name: 'Electronics', y1: 60, y2: 58, y3: 60, y4: 55 });

  await db.users.create({ name: 'Srianth Sundar', email: 'srianthsundar60@gmail.com', password: h('admin123'), role: 'admin', phone: '9876500001', departmentId: null });
  await db.users.create({ name: 'Srinath Sundar', email: 'srinathsundar363@gmail.com', password: h('dpadmin123'), role: 'dept', phone: '9876500002', departmentId: cse.id });
  const p1 = await db.users.create({ name: 'Mera Bean', email: 'merabean69@gmail.com', password: h('proc123'), role: 'proctor', phone: '9876500003', departmentId: cse.id });
  const p2 = await db.users.create({ name: 'Dr. Rani', email: 'rani@example.com', password: h('proc123'), role: 'proctor', phone: '9876500004', departmentId: cse.id });
  await db.users.create({ name: 'ECE Proctor', email: 'ece.proctor@example.com', password: h('proc123'), role: 'proctor', phone: '9876500005', departmentId: ece.id });

  const subs = {
    '3-5': ['Computer Networks', 'Operating Systems', 'Database Systems', 'Software Engineering'],
    '2-3': ['Data Structures', 'Discrete Maths', 'Digital Logic'],
  };
  const subjects = [];
  for (const [k, list] of Object.entries(subs)) {
    const [year, semester] = k.split('-').map(Number);
    for (const [i, name] of list.entries()) {
      subjects.push(await db.subjects.create({ departmentId: cse.id, year, semester, name, code: `CS${year}${semester}${i + 1}` }));
    }
  }

  const first = ['Arun', 'Bala', 'Charan', 'Divya', 'Eswar', 'Farah', 'Gokul', 'Hari', 'Indu', 'Jeeva', 'Kavin', 'Lakshmi'];
  const students = [];
  const add = async (i, year, semester, proctorId, phone) => students.push(await db.students.create({
    departmentId: cse.id,
    proctorId,
    name: first[i],
    regNo: `CS${year}${String(i + 1).padStart(3, '0')}`,
    year,
    section: 'A',
    semester,
    parentPhone: phone,
  }));
  for (let i = 0; i < 6; i++) await add(i, 3, 5, p1.id, `98765${10000 + i}`);
  for (let i = 6; i < 8; i++) await add(i, 2, 3, p1.id, `98765${10000 + i}`);
  for (let i = 8; i < 11; i++) await add(i, 3, 5, p2.id, `98765${10000 + i}`);
  await add(11, 3, 5, null, '12345'); // invalid number (demo)

  for (const [si, s] of students.filter(s => s.proctorId === p1.id).entries()) {
    for (const [subi, sub] of subjects.filter(x => x.year === s.year && x.semester === s.semester).entries()) {
      await db.marks.create({ studentId: s.id, subjectId: sub.id, exam: 'IA1', marks: 35 + (((si + 1) * 7 + (subi + 1) * 13) % 60) });
    }
  }

  await db.templates.create({ departmentId: cse.id, text: C.DEFAULT_TEMPLATE });
  const t = new Date().toISOString();
  await db.messages.create({ proctorId: p1.id, departmentId: cse.id, studentId: students[0].id, studentName: students[0].name, phone: students[0].parentPhone, text: 'Sample message', exam: 'IA1', status: 'sent', time: t });
  await db.messages.create({ proctorId: p1.id, departmentId: cse.id, studentId: students[1].id, studentName: students[1].name, phone: students[1].parentPhone, text: 'Sample message', exam: 'IA1', status: 'failed', error: 'Provider error', time: t });
  await db.logs.create({ time: t, userId: p1.id, userName: p1.name, role: 'proctor', departmentId: cse.id, action: 'Create marks/bulk' });

  console.log('Supabase seed completed.');
}

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
