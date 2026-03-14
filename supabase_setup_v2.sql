-- Drop all old tables
drop table if exists notifications cascade;
drop table if exists grades cascade;
drop table if exists announcements cascade;
drop table if exists project_tasks cascade;
drop table if exists tasks cascade;
drop table if exists attendance cascade;
drop table if exists users cascade;

-- Users table
create table users (
  id text primary key,
  name text not null,
  email text unique not null,
  password text not null,
  role text not null check (role in ('student', 'teacher')),
  roll_number text,
  branch text,
  branch_custom text,
  points integer default 0,
  avatar_url text,
  is_removed boolean default false,
  created_at timestamptz default now()
);

-- Tasks table
create table tasks (
  id text primary key,
  student_id text references users(id) on delete cascade,
  title text not null,
  description text,
  start_date date not null,
  end_date date not null,
  priority text not null check (priority in ('high', 'medium', 'low')) default 'medium',
  status text not null check (status in ('pending', 'completed')) default 'pending',
  assigned_by text,
  assigned_by_name text,
  completed_at timestamptz,
  delay_reason text,
  created_at timestamptz default now()
);

-- Grades table
create table grades (
  id text primary key,
  student_id text references users(id) on delete cascade,
  subject text not null,
  marks numeric not null check (marks >= 0 and marks <= 100),
  remarks text,
  added_by text,
  created_at timestamptz default now()
);

-- Attendance table
create table attendance (
  id text primary key,
  student_id text references users(id) on delete cascade,
  date date not null,
  status text not null default 'present',
  created_at timestamptz default now(),
  unique(student_id, date)
);

-- Announcements table
create table announcements (
  id text primary key,
  title text not null,
  message text not null,
  target text not null check (target in ('all', 'student', 'teacher')),
  author_name text,
  author_role text,
  created_at timestamptz default now()
);

-- Notifications table
create table notifications (
  id text primary key,
  user_id text not null,
  type text not null,
  title text not null,
  message text not null,
  icon text,
  color text,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- Disable RLS on all tables
alter table users disable row level security;
alter table tasks disable row level security;
alter table grades disable row level security;
alter table attendance disable row level security;
alter table announcements disable row level security;
alter table notifications disable row level security;
