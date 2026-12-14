# Proctor Portal

React (Vite) + Express. Send internal marks to parents.

## Run
```
cd server && npm install && npm start     # http://localhost:5000
cd client && npm install && npm run dev   # http://localhost:5173
```

## Demo logins
| Role | Email | Password |
|---|---|---|
| Overall admin | srianthsundar60@gmail.com | admin123 |
| Department admin | srinathsundar363@gmail.com | dpadmin123 |
| Proctor | merabean69@gmail.com | proc123 |

## Your two integration points
1. **Database** - `server/src/db.js`. Re-implement `all / get / create / update / remove` for each collection
   (users, departments, students, subjects, marks, templates, messages, logs). Routes need no change.
   Delete `server/src/seed.js` (and its call in `index.js`) when done.
2. **Message automation** - `server/src/messageService.js`. Fill in `sendToParent(phone, text)`;
   return `{ ok: true }` or `{ ok: false, error }`. Sending, status log and resend already use it.

## Where things are
- `server/src/routes.js` all API routes, role-protected. `crud.js` generic CRUD. `config.js` exams, pass mark, phone rule, default password.
- `client/src/pages/` one file per area. `CrudPage.jsx` is the reusable list + add/edit/delete page.
- Template placeholders: `{parent} {student} {regNo} {exam} {marks} {proctor} {department}`.
- CSV columns - students: `name, regNo, year, section, semester, parentPhone`. Marks: `regNo, marks`.
- Set `JWT_SECRET` before deploying. New users get password `Welcome@123` unless one is entered.
- Light theme by default; Dark/Light toggle in the top bar.
