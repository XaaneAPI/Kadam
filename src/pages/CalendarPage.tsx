import { addDays, format, startOfWeek } from "date-fns";
import { CalendarOff, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Card, Modal, PageHeader } from "../components/UI";
import { eventsForDate, eventTime } from "../domain/calendar";
import { proposeRecovery } from "../domain/recovery";
import type { CalendarEvent } from "../domain/types";
import { createId } from "../lib/id";
import { useApp } from "../store/AppContext";

export function CalendarPage() {
  const { data, update } = useApp();
  const [offset, setOffset] = useState(0);
  const [holidayOpen, setHolidayOpen] = useState(false);
  const [eventOpen, setEventOpen] = useState(false);
  const [holidayDate, setHolidayDate] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [eventStart, setEventStart] = useState("");
  const [eventEnd, setEventEnd] = useState("");
  const [eventRecurrence, setEventRecurrence] =
    useState<NonNullable<CalendarEvent["recurrence"]>>("none");
  const start = startOfWeek(addDays(new Date(), offset * 7), { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
  const holidayDates = new Set(data.holidays.map((holiday) => holiday.date));
  const recovery = useMemo(() => {
    const displaced = data.tasks.filter((task) => task.status === "deferred");
    const future = Array.from({ length: 7 }, (_, index) =>
      format(addDays(new Date(), index + 1), "yyyy-MM-dd")
    );
    return proposeRecovery(displaced, future, data.profile.studyMinutes, 25, data.holidays);
  }, [data]);

  const addHoliday = () => {
    if (!holidayDate) return;
    update((draft) => {
      draft.holidays.push({ id: createId(), date: holidayDate, minutesAvailable: 0 });
      return draft;
    });
    setHolidayOpen(false);
  };

  const addEvent = () => {
    if (!eventTitle.trim() || !eventStart || !eventEnd || eventEnd <= eventStart) return;
    update((draft) => {
      draft.events.push({
        id: createId(),
        title: eventTitle.trim(),
        kind: "study",
        startsAt: eventStart,
        endsAt: eventEnd,
        allDay: false,
        recurrence: eventRecurrence,
        reminderMinutes: 10
      });
      return draft;
    });
    if (data.notifications && "Notification" in window && Notification.permission === "granted")
      new Notification("Scheduled", { body: `${eventTitle.trim()} was added to your calendar.` });
    setEventTitle("");
    setEventStart("");
    setEventEnd("");
    setEventOpen(false);
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Plan around real life"
        title="Calendar"
        description="Classes, deadlines, study blocks, and unavailable days in one place."
        actions={
          <div className="header-actions">
            <button className="button secondary" onClick={() => setHolidayOpen(true)}>
              <CalendarOff size={18} /> Plan time away
            </button>
            <button className="button primary" onClick={() => setEventOpen(true)}>
              <Plus size={18} /> Exact-time event
            </button>
          </div>
        }
      />
      <Card className="calendar-card">
        <div className="calendar-toolbar">
          <button
            className="icon-button"
            onClick={() => setOffset((value) => value - 1)}
            aria-label="Previous week"
          >
            <ChevronLeft />
          </button>
          <h2>
            {format(start, "d MMM")} – {format(addDays(start, 6), "d MMM yyyy")}
          </h2>
          <button
            className="icon-button"
            onClick={() => setOffset((value) => value + 1)}
            aria-label="Next week"
          >
            <ChevronRight />
          </button>
        </div>
        <div className="week-grid">
          {days.map((day) => {
            const iso = format(day, "yyyy-MM-dd");
            const tasks = data.tasks.filter((task) => task.dueDate === iso);
            const events = eventsForDate(data.events, iso);
            return (
              <div
                className={
                  format(day, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")
                    ? "day-column today"
                    : "day-column"
                }
                key={iso}
              >
                <header>
                  <span>{format(day, "EEE")}</span>
                  <strong>{format(day, "d")}</strong>
                </header>
                {holidayDates.has(iso) && (
                  <div className="calendar-event holiday">
                    <CalendarOff /> Unavailable
                  </div>
                )}
                {tasks.map((task) => (
                  <div className="calendar-event" key={task.id}>
                    <span>{task.title}</span>
                    <small>{task.subject ?? task.kind}</small>
                  </div>
                ))}
                {events.map((event) => (
                  <div className="calendar-event timed" key={event.id}>
                    <span>{event.title}</span>
                    <small>{eventTime(event)}</small>
                    {event.recurrence && event.recurrence !== "none" && (
                      <small>Repeats {event.recurrence}</small>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </Card>
      {(recovery.displacedMinutes > 0 || data.holidays.length > 0) && (
        <Card className="recovery-card">
          <div>
            <Badge tone="warning">Recovery preview</Badge>
            <h2>Keep missed work manageable</h2>
            <p>
              {recovery.displacedMinutes} minutes displaced ·{" "}
              {recovery.unresolvedMinutes
                ? `${recovery.unresolvedMinutes} minutes still need a decision`
                : "all required work can fit safely"}
            </p>
          </div>
          <div className="recovery-days">
            {recovery.days.map((day) => (
              <div key={day.date}>
                <strong>{format(new Date(`${day.date}T12:00:00`), "EEE d MMM")}</strong>
                <span>+{day.addedMinutes} min</span>
              </div>
            ))}
            {!recovery.days.length && (
              <p className="muted">No deferred work needs redistribution yet.</p>
            )}
          </div>
        </Card>
      )}
      {holidayOpen && (
        <Modal title="Plan an unavailable day" onClose={() => setHolidayOpen(false)}>
          <div className="form-stack">
            <p>
              Choose a full day when you cannot study. You will preview recovery before any work is
              moved.
            </p>
            <label>
              Date
              <input
                autoFocus
                type="date"
                value={holidayDate}
                onChange={(event) => setHolidayDate(event.target.value)}
              />
            </label>
            <div className="gentle-note">
              Urgent deadlines stay protected. Optional career work moves first.
            </div>
            <div className="modal-actions">
              <button className="button ghost" onClick={() => setHolidayOpen(false)}>
                Cancel
              </button>
              <button className="button primary" disabled={!holidayDate} onClick={addHoliday}>
                <Plus size={17} /> Add unavailable day
              </button>
            </div>
          </div>
        </Modal>
      )}
      {eventOpen && (
        <Modal title="Schedule an exact-time event" onClose={() => setEventOpen(false)}>
          <div className="form-stack">
            <label>
              Title
              <input
                autoFocus
                value={eventTitle}
                onChange={(event) => setEventTitle(event.target.value)}
                placeholder="For example, Database revision"
              />
            </label>
            <label>
              Starts
              <input
                type="datetime-local"
                value={eventStart}
                onChange={(event) => setEventStart(event.target.value)}
              />
            </label>
            <label>
              Ends
              <input
                type="datetime-local"
                value={eventEnd}
                onChange={(event) => setEventEnd(event.target.value)}
              />
            </label>
            <label>
              Repeat
              <select
                value={eventRecurrence}
                onChange={(event) =>
                  setEventRecurrence(event.target.value as NonNullable<CalendarEvent["recurrence"]>)
                }
              >
                <option value="none">Does not repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </label>
            <p className="muted">A reminder is set for 10 minutes before the event.</p>
            <div className="modal-actions">
              <button className="button ghost" onClick={() => setEventOpen(false)}>
                Cancel
              </button>
              <button
                className="button primary"
                disabled={!eventTitle.trim() || !eventStart || !eventEnd || eventEnd <= eventStart}
                onClick={addEvent}
              >
                <Plus size={17} /> Schedule
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
