-- Schemat bazy dla aplikacji Planner.
-- Uruchom całość w Supabase: SQL Editor -> New query -> wklej -> Run.

create table members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text not null,
  created_at timestamptz not null default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  date date not null,
  assignee_id uuid references members(id) on delete set null,
  creator_id uuid references members(id) on delete set null,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'paused', 'done')),
  priority text not null default 'normal' check (priority in ('critical', 'high', 'normal', 'low')),
  created_at timestamptz not null default now()
);

create table task_updates (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id) on delete cascade,
  author_id uuid references members(id) on delete set null,
  content text not null,
  created_at timestamptz not null default now()
);

-- Dostęp otwarty (apka bez logowania — chroni ją tylko nieznajomość adresu i klucza).
alter table members enable row level security;
alter table tasks enable row level security;
alter table task_updates enable row level security;

create policy "open members" on members for all using (true) with check (true);
create policy "open tasks" on tasks for all using (true) with check (true);
create policy "open updates" on task_updates for all using (true) with check (true);

-- Synchronizacja na żywo między komputerami
alter publication supabase_realtime add table members;
alter publication supabase_realtime add table tasks;
alter publication supabase_realtime add table task_updates;

-- ===================================================================
-- JEŚLI BAZA JUŻ ISTNIEJE (uruchamiałeś wcześniejszą wersję tego pliku),
-- NIE uruchamiaj całości ponownie — wykonaj tylko poniższą migrację:
--
-- alter table tasks drop constraint tasks_status_check;
-- alter table tasks add constraint tasks_status_check
--   check (status in ('todo', 'in_progress', 'paused', 'done'));
-- alter table tasks add column priority text not null default 'normal'
--   check (priority in ('critical', 'high', 'normal', 'low'));
-- ===================================================================
