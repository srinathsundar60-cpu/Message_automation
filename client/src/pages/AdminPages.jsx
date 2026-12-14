import CrudPage from '../CrudPage.jsx';

const person = [
  { key: 'name', label: 'Name' }, { key: 'email', label: 'Email', type: 'email' },
  { key: 'phone', label: 'Phone', type: 'tel' }, { key: 'password', label: 'Password', hint: 'Blank = default', optional: true },
];
const pcols = [{ label: 'Name', key: 'name' }, { label: 'Email', key: 'email' }, { label: 'Phone', key: 'phone' }];

export const Departments = () => (
  <CrudPage title="Departments" path="/departments"
    columns={[{ label: 'Name', key: 'name' }, { label: 'Y1', key: 'y1' }, { label: 'Y2', key: 'y2' }, { label: 'Y3', key: 'y3' }, { label: 'Y4', key: 'y4' }, { label: 'Proctors', key: 'proctorCount' }]}
    fields={[{ key: 'name', label: 'Name' }, ...[1, 2, 3, 4].map(n => ({ key: 'y' + n, label: `Year ${n} students`, type: 'number' }))]}
    defaults={{ y1: 0, y2: 0, y3: 0, y4: 0 }} />
);

export const DeptAdmins = () => (
  <CrudPage title="Department admins" path="/dept-admins" columns={[...pcols, { label: 'Dept id', key: 'departmentId' }]}
    fields={[{ key: 'departmentId', label: 'Department', from: { url: '/departments', label: 'name' } }, ...person]} />
);

export const Admins = () => <CrudPage title="Admins" path="/admins" columns={pcols} fields={person} />;
