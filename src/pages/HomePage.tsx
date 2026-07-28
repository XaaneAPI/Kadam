import { ArrowRight, BookOpen, CalendarClock, Check, Clock3, Flame, Lightbulb } from "lucide-react";
import { Link } from "react-router-dom";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { generatePlan } from "../domain/planner";
import type { StudyTask } from "../domain/types";
import { useApp } from "../store/AppContext";
import { Badge, Card, PageHeader, Progress } from "../components/UI";
import { useToday } from "../lib/clock";

export function HomePage({ onFocus }: { onFocus: (task: StudyTask) => void }) {
  const { data } = useApp();
  const today = useToday();
  const plan = generatePlan({
    date: today,
    tasks: data.tasks,
    capacityMinutes: data.profile.studyMinutes,
    hardMaximumMinutes: Math.round(data.profile.studyMinutes * 1.5)
  });
  const completed = data.tasks.filter((task) => task.status === "completed");
  const focusedMinutesToday = data.sessions
    .filter((session) => session.completedAt.slice(0, 10) === today)
    .reduce((sum, session) => sum + session.focusedMinutes, 0);
  const next = plan.items[0];
  const deadlines = data.tasks
    .filter((task) => task.dueDate && task.status !== "completed" && task.status !== "cancelled")
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
    .slice(0, 3);

  return (
    <div className="page">
      <PageHeader
        eyebrow={format(new Date(), "EEEE, d MMMM")}
        title={`Good ${greeting()}, ${data.profile.name || "there"}`}
        description={`Semester ${data.profile.semester} · Let’s choose one useful next step.`}
        actions={<Badge tone="success">Your data is saved</Badge>}
      />

      <div className="home-grid">
        <Card className="next-action">
          <div className="card-heading">
            <div>
              <p className="eyebrow">Next action</p>
              <h2>{next?.title ?? "Your plan is clear"}</h2>
            </div>
            <span className="soft-icon">
              <BookOpen />
            </span>
          </div>
          {next ? (
            <>
              <div className="task-meta">
                <Badge tone="info">{next.subject ?? next.kind}</Badge>
                <span>
                  <Clock3 size={16} /> {next.scheduledMinutes} min
                </span>
              </div>
              <p className="selection-reason">
                <Lightbulb size={17} /> {next.reason}
              </p>
              <div className="card-actions">
                <button className="button primary" onClick={() => onFocus(next)}>
                  Start now <ArrowRight size={17} />
                </button>
                <Link className="button ghost" to="/today">
                  See full plan
                </Link>
              </div>
            </>
          ) : (
            <p>
              You have completed all current tasks. Add a subject or project when you are ready.
            </p>
          )}
        </Card>

        <Card className="time-card">
          <p className="eyebrow">Today’s focused time</p>
          <div
            className="time-ring"
            style={
              {
                "--progress": `${Math.min(100, (focusedMinutesToday / Math.max(1, data.profile.studyMinutes)) * 100)}%`
              } as React.CSSProperties
            }
          >
            <div>
              <strong>{focusedMinutesToday}</strong>
              <span>of {data.profile.studyMinutes} min</span>
            </div>
          </div>
          <p>
            {focusedMinutesToday
              ? "A steady start. Keep the next block focused."
              : "This fills up when you finish a focus session."}
          </p>
        </Card>

        <Card>
          <div className="card-title-row">
            <div>
              <p className="eyebrow">Upcoming</p>
              <h2>Deadlines</h2>
            </div>
            <Link to="/calendar">View calendar</Link>
          </div>
          <div className="deadline-list">
            {deadlines.length ? (
              deadlines.map((task) => (
                <div key={task.id}>
                  <span className="date-chip">
                    <strong>{format(new Date(`${task.dueDate}T12:00:00`), "dd")}</strong>
                    {format(new Date(`${task.dueDate}T12:00:00`), "MMM")}
                  </span>
                  <span>
                    <strong>{task.title}</strong>
                    <small>{task.subject ?? task.kind}</small>
                  </span>
                  <DeadlineBadge dueDate={task.dueDate ?? ""} today={today} />
                </div>
              ))
            ) : (
              <div className="inline-empty">
                <CalendarClock />
                <span>
                  <strong>No deadlines added yet</strong>
                  <small>Add assignments from the Today page.</small>
                </span>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="card-title-row">
            <div>
              <p className="eyebrow">This semester</p>
              <h2>Your progress</h2>
            </div>
            <Flame className="amber-icon" />
          </div>
          <div className="progress-stack">
            <Progress
              label="University learning"
              value={
                data.subjects.length
                  ? data.subjects.reduce((sum, subject) => sum + subject.progress, 0) /
                    data.subjects.length
                  : 0
              }
            />
            <Progress
              label="Career foundations"
              value={
                (data.mastery.filter((topic) => topic.state !== "not_started").length /
                  Math.max(1, data.mastery.length)) *
                100
              }
            />
            <Progress
              label="Tasks completed"
              value={(completed.length / Math.max(1, data.tasks.length)) * 100}
            />
          </div>
        </Card>
      </div>
      <Card className="insight-banner">
        <span className="soft-icon">
          <Lightbulb />
        </span>
        <div>
          <strong>A helpful thought</strong>
          <p>
            Finishing a smaller plan consistently teaches the planner more than creating an
            ambitious plan and skipping it.
          </p>
        </div>
        <span className="check-mark">
          <Check />
        </span>
      </Card>
    </div>
  );
}

function DeadlineBadge({ dueDate, today }: { dueDate: string; today: string }) {
  const days = differenceInCalendarDays(parseISO(dueDate), parseISO(today));
  if (days < 0) {
    return (
      <Badge tone="danger">{`Overdue by ${Math.abs(days)} day${days === -1 ? "" : "s"}`}</Badge>
    );
  }
  if (days === 0) return <Badge tone="danger">Due today</Badge>;
  if (days === 1) return <Badge tone="warning">Due tomorrow</Badge>;
  if (days <= 7) return <Badge tone="warning">{`Due in ${days} days`}</Badge>;
  if (days <= 30) return <Badge tone="info">{`Due in ${days} days`}</Badge>;
  return <Badge tone="neutral">Plenty of time</Badge>;
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
