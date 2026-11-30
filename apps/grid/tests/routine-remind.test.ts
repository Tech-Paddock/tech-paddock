// @vitest-environment jsdom
// The routine form's reminder time. jsdom proves the value that is sent; the native time
// picker itself is phone-only behaviour and is the owner's check (NOTES.md, Routines to To Do).
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AddRoutine, RemindTime } from "@/app/Routines";

afterEach(cleanup);
const ID = "11111111-1111-4111-8111-111111111111";

describe("the routine form's reminder time", () => {
  it("defaults to noon and sends the time with the new routine", () => {
    const send = vi.fn(async (..._a: unknown[]) => true);
    render(createElement(AddRoutine, { send }));
    fireEvent.click(screen.getByText("Add a routine"));
    expect((screen.getByLabelText("Reminder time") as HTMLInputElement).value).toBe("12:00");
    fireEvent.change(screen.getByLabelText("Routine name"), { target: { value: "Sample routine" } });
    fireEvent.change(screen.getByLabelText("Reminder time"), { target: { value: "07:45" } });
    fireEvent.click(screen.getByText("Save routine"));
    expect(send).toHaveBeenCalledWith("Add routine: Sample routine", "/api/routines", expect.objectContaining({ op: "add", name: "Sample routine", remind_at: "07:45" }));
  });

  it("sends noon when the time is left alone", () => {
    const send = vi.fn(async (..._a: unknown[]) => true);
    render(createElement(AddRoutine, { send }));
    fireEvent.click(screen.getByText("Add a routine"));
    fireEvent.change(screen.getByLabelText("Routine name"), { target: { value: "Sample routine" } });
    fireEvent.click(screen.getByText("Save routine"));
    expect(send.mock.calls[0][2]).toMatchObject({ remind_at: "12:00" });
  });

  it("changing a routine's time sends a remind op; an unchanged or cleared time sends nothing", () => {
    const send = vi.fn(async (..._a: unknown[]) => true);
    render(createElement(RemindTime, { routine: { id: ID, name: "Sample routine", remind_at: "12:00" }, send }));
    const input = screen.getByLabelText("Reminder time for Sample routine");
    fireEvent.change(input, { target: { value: "" } });
    expect(send).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "18:30" } });
    expect(send).toHaveBeenCalledWith("Reminder time for Sample routine", "/api/routines", { op: "remind", id: ID, remind_at: "18:30" });
  });
});
