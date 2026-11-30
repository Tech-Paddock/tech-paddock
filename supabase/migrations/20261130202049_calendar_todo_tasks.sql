-- Routines go to Microsoft To Do, not the calendar (paddock-issues #82, owner's choice 2026-11-30).
--
-- Two more maps beside `calendar.calendars` and `calendar.events`, for the To Do side of the
-- household's Outlook account. The outbox, flush, lock and retry are unchanged: a row whose
-- `source_id` starts `todo:` is pushed to To Do instead of the calendar.
--
-- `task_lists`  app -> the To Do list made for it ("Grid"), so one is never made twice.
-- `tasks`       (app, source_id) -> the To Do task id and the list it sits in, so a second
--               upsert updates rather than duplicates and a delete finds its task. The list id
--               is kept on the row so a delete does not depend on `task_lists`.
--
-- RLS is on for both with no policy; the server reads and writes them through the service role
-- only, as every other `calendar` table. Grants are as `grant_calendar_schema_usage` gives the rest.
--
-- **Shape: additive.** Two new tables in the existing `calendar` schema; nothing existing is touched.

create table calendar.task_lists (
  app text primary key check (app ~ '^[a-z][a-z0-9-]{0,30}$'),
  graph_id text not null,
  created_at timestamptz not null default now()
);

create table calendar.tasks (
  app text not null check (app ~ '^[a-z][a-z0-9-]{0,30}$'),
  source_id text not null,
  graph_id text not null,
  list_id text not null,
  updated_at timestamptz not null default now(),
  primary key (app, source_id)
);

alter table calendar.task_lists enable row level security;
alter table calendar.tasks enable row level security;

grant all on calendar.task_lists, calendar.tasks to anon, authenticated, service_role;

notify pgrst, 'reload schema';
