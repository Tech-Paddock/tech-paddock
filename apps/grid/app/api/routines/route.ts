import { handleWrite } from "@/lib/api";
import { routineEvent, routineGone, sendQuietly, senderFor } from "@/lib/calendar-map";
import { readRoutineForCalendar, writeRoutine } from "@/lib/db";
import { parseRoutine } from "@/lib/validate";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export function POST(request: Request) {
  return handleWrite(request, parseRoutine, (o) => writeRoutine(o), async (o, req) => {
    if (o.op === "tick") return;
    if (o.op === "archive") {
      await sendQuietly(senderFor(req), routineGone(o.id));
      return;
    }
    // Add or change of reminder time: read back, so a retried add of a routine already retired does not bring it back, and a new time updates the task in place.
    const routine = await readRoutineForCalendar(o.id);
    if (routine && !routine.archived_at) await sendQuietly(senderFor(req), routineEvent(routine));
  });
}
