-- A routine's own reminder time (paddock-issues #82, owner 2026-11-30: "allow for input of a time.
-- Default to noon").
--
-- `remind_at` is a time of day, Denver wall-clock, the time of the reminder on the routine's
-- Microsoft To Do task. NOT NULL with a default of 12:00, so every routine that exists now reads
-- as noon with no backfill, and a routine added without one gets noon. (A nullable column meaning
-- noon would put that rule in every reader; the default keeps it in one place.)
--
-- **Shape: additive.** One new column with a constant default; no existing column or row changes
-- meaning, and the old code (which never names the column) keeps working against it.

alter table grid.routines
  add column remind_at time not null default '12:00';

comment on column grid.routines.remind_at is 'Reminder time of day, Denver wall-clock, for the routine''s Microsoft To Do task. Noon unless set.';

notify pgrst, 'reload schema';
