import { addDays, weekdayOf } from "./days";
import { sendCalendarEvent, type CalendarEvent } from "./calendar-client";

/**
 * Grid as a caller of the household calendar (#68; contract in RULES.md,
 * "Calendar contract"). Grid sends through the stamped `sendCalendarEvent`, never
 * the calendar module directly, so nothing here changes when the route moves.
 *
 * - **`source_id` is the row's own id**, so a resend updates the same event.
 * - **Routines** (with the reminder time the owner set, noon by default) go to Microsoft To Do, not the calendar (#82): a weekly repeating task
 *   with a reminder on their weekdays (they have no time of day yet). Their `source_id` is
 *   `todo:<row id>`, which is how the calendar route tells a task from an event through the
 *   stamped client. Retiring one deletes its task. A routine that was ever an event has it
 *   deleted on its next send.
 * - **Tasks with a due date** are all-day events on that day; a task ticked
 *   done, or with its date cleared, has its event deleted.
 * - **It never throws and never fails a save**: a calendar that is down only
 *   means the event waits for the next send or the backfill.
 */
export const APP = "grid";

/** The prefix that sends a `source_id` to To Do (`TODO_PREFIX` in `lib/calendar/validate.ts`); written out so this file stays free of the calendar module. */
export const TODO = "todo:";

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

type Sender = (event: CalendarEvent) => Promise<{ ok: boolean }>;
type HasHeaders = { headers: { get(name: string): string | null } };

/** The Denver calendar day now. A routine's repeat starts here: Grid has no earlier date to give it. */
export function denverToday(now: Date = new Date()): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Denver", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (t: string) => p.find((x) => x.type === t)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function routineEvent(r: { id: string; name: string; weekdays: number[]; remind_at?: string }, today: string = denverToday()): CalendarEvent {
  // The first day on or after today that the routine runs, so the series starts on one of its own weekdays.
  let start = today;
  for (let i = 0; i < 7 && !r.weekdays.includes(weekdayOf(start)); i++) start = addDays(start, 1);
  return {
    app: APP,
    source_id: `${TODO}${r.id}`,
    op: "upsert",
    title: r.name,
    // A timed start: its time is the routine's reminder time, which is all To Do reads of it (the end is unused).
    start: `${start}T${r.remind_at ?? "12:00"}`,
    recurrence: { freq: "weekly", days_of_week: [...r.weekdays].sort((a, b) => a - b).map((d) => DAY_NAMES[d]) },
  };
}

export function routineGone(id: string): CalendarEvent {
  return { app: APP, source_id: `${TODO}${id}`, op: "delete" };
}

/** A task's event: on its due day while it is open and dated, otherwise none (a delete). */
export function taskEvent(t: { id: string; title: string; due_on: string | null; done_on: string | null }): CalendarEvent {
  if (!t.due_on || t.done_on) return { app: APP, source_id: t.id, op: "delete" };
  return { app: APP, source_id: t.id, op: "upsert", title: t.title, start: t.due_on, all_day: true };
}

export function senderFor(request: HasHeaders): Sender {
  return (event) => sendCalendarEvent(request, event);
}

/** Sends one event, swallowing anything: the save that caused it has already succeeded. */
export async function sendQuietly(send: Sender, event: CalendarEvent | null): Promise<boolean> {
  if (!event) return false;
  try {
    return (await send(event)).ok;
  } catch {
    return false;
  }
}
