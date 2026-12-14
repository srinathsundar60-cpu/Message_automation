-- Proctor Portal - Supabase PostgreSQL Schema
-- Run this in your Supabase project's SQL Editor to create all tables.

create extension if not exists "pgcrypto";

-- 1. Departments
create table if not exists departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  y1 integer not null default 0,
  y2 integer not null default 0,
  y3 integer not null default 0,
  y4 integer not null default 0
);

-- 2. Users (admin, dept, proctor)
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password text not null,
  role text not null check (role in ('admin', 'dept', 'proctor')),
  phone text,
  "departmentId" uuid references departments(id) on delete set null,
  photo text
);

-- 3. Students
create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  "departmentId" uuid not null references departments(id) on delete cascade,
  "proctorId" uuid references users(id) on delete set null,
  name text not null,
  "regNo" text not null,
  year integer not null,
  section text not null,
  semester integer not null,
  "parentPhone" text not null,
  unique ("departmentId", "regNo")
);

-- 4. Subjects
create table if not exists subjects (
  id uuid primary key default gen_random_uuid(),
  "departmentId" uuid not null references departments(id) on delete cascade,
  year integer not null,
  semester integer not null,
  name text not null,
  code text
);

-- 5. Marks
create table if not exists marks (
  id uuid primary key default gen_random_uuid(),
  "studentId" uuid not null references students(id) on delete cascade,
  "subjectId" uuid not null references subjects(id) on delete cascade,
  exam text not null,
  marks numeric not null,
  unique ("studentId", "subjectId", exam)
);

-- 6. Templates
create table if not exists templates (
  id uuid primary key default gen_random_uuid(),
  "departmentId" uuid not null unique references departments(id) on delete cascade,
  text text not null
);

-- 7. Messages
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  "proctorId" uuid references users(id) on delete set null,
  "departmentId" uuid references departments(id) on delete cascade,
  "studentId" uuid references students(id) on delete set null,
  "studentName" text,
  phone text not null,
  text text not null,
  exam text,
  status text not null check (status in ('sent', 'failed')),
  error text,
  time timestamptz not null default now()
);

-- 8. Audit Logs
create table if not exists logs (
  id uuid primary key default gen_random_uuid(),
  time timestamptz not null default now(),
  "userId" uuid references users(id) on delete set null,
  "userName" text,
  role text,
  "departmentId" uuid references departments(id) on delete set null,
  action text not null
);

-- Helpful indexes
create index if not exists idx_users_role on users(role);
create index if not exists idx_users_department on users("departmentId");
create index if not exists idx_students_department on students("departmentId");
create index if not exists idx_students_proctor on students("proctorId");
create index if not exists idx_subjects_dept_yr_sem on subjects("departmentId", year, semester);
create index if not exists idx_marks_student_exam on marks("studentId", exam);
create index if not exists idx_messages_proctor_time on messages("proctorId", time desc);
create index if not exists idx_logs_time on logs(time desc);

-- Enable Row Level Security (the Express server uses the service_role key, which bypasses RLS)
alter table departments enable row level security;
alter table users enable row level security;
alter table students enable row level security;
alter table subjects enable row level security;
alter table marks enable row level security;
alter table templates enable row level security;
alter table messages enable row level security;
alter table logs enable row level security;

-- Grant table access to service_role
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
