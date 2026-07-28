import {
  AlertTriangle,
  CalendarPlus,
  Check,
  Circle,
  Clock3,
  Plus,
  Play,
  RotateCcw
} from "lucide-react";
import { useState } from "react";
import { addDays, format } from "date-fns";
import { Badge, Card, EmptyState, Modal, PageHeader } from "../components/UI";
import { generatePlan } from "../domain/planner";
import type { StudyTask, TaskKind } from "../domain/types";
import { createId } from "../lib/id";
import { useApp } from "../store/AppContext";
import { useToday } from "../lib/clock";

export function TodayPage({ onFocus }: { onFocus: (task: StudyTask) => void }) {
  const { data, update } = useApp();
  const [adding, setAdding] = useState(false);
  const today = useToday();
  const plan = generatePlan({
    date: today,
    tasks: data.tasks,
    capacityMinutes: data.profile.studyMinutes,
    hardMaximumMinutes: Math.round(data.profile.studyMinutes * 1.5)
  });

  const setStatus = (id: string, status: StudyTask["status"]) =>
    update((draft) => {
      const task = draft.tasks.find((item) => item.id === id);
      if (task) {
        task.status = status;
        if (status === "planned") delete task.deferredUntil;
      }
      return draft;
    });

  const moveToTomorrow = (id: string) =>
    update((draft) => {
      const task = draft.tasks.find((item) => item.id === id);
      if (task) {
        task.status = "deferred";
        task.deferredUntil = format(addDays(new Date(), 1), "yyyy-MM-dd");
      }
      return draft;
    });

  const bringBack = (id: string) =>
    update((draft) => {
      const task = draft.tasks.find((item) => item.id === id);
      if (task) {
        task.status = "planned";
        delete task.deferredUntil;
      }
      return draft;
    });

  return (
    <div className="page">
      <PageHeader
        eyebrow={format(new Date(), "EEEE, d MMMM")}
        title="Today’s plan"
        description={`${plan.totalMinutes} planned minutes · ${plan.items.length} focused steps`}
        actions={
          <button className="button primary" onClick={() => setAdding(true)}>
            <Plus size={18} /> Add a task
          </button>
        }
      />
      {plan.overloaded && (
        <div className="alert alert-warning">
          <AlertTriangle />
          <div>
            <strong>Today has more urgent work than your safe limit.</strong>
            <p>Review deadlines and move optional work. The planner has not hidden the conflict.</p>
          </div>
        </div>
      )}
      <div className="today-layout">
        <div className="plan-list">
          {plan.items.length ? (
            plan.items.map((task, index) => (
              <Card
                className={`plan-task ${task.status === "completed" ? "completed" : ""}`}
                key={task.id}
              >
                <div className="task-number">
                  {task.status === "completed" ? <Check /> : index + 1}
                </div>
                <div className="task-content">
                  <div className="task-topline">
                    <Badge tone={task.optional ? "neutral" : "info"}>
                      {task.subject ?? task.kind}
                    </Badge>
                    <span>
                      <Clock3 size={15} /> {task.scheduledMinutes} min
                    </span>
                  </div>
                  <h2>{task.title}</h2>
                  <p>{task.reason}</p>
                  <div className="task-actions">
                    {task.status !== "completed" && (
                      <button className="button primary small" onClick={() => onFocus(task)}>
                        <Play size={15} /> Start
                      </button>
                    )}
                    <button
                      className="button ghost small"
                      onClick={() =>
                        setStatus(task.id, task.status === "completed" ? "planned" : "completed")
                      }
                    >
                      {task.status === "completed" ? <RotateCcw size={15} /> : <Circle size={15} />}
                      {task.status === "completed" ? "Undo" : "Mark complete"}
                    </button>
                    <button className="button ghost small" onClick={() => moveToTomorrow(task.id)}>
                      Move to tomorrow
                    </button>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card>
              <EmptyState
                title="Today’s plan is clear"
                description="Add a subject task or take a proper rest. You do not need to stay busy for the app."
                action={
                  <button className="button primary" onClick={() => setAdding(true)}>
                    Add a task
                  </button>
                }
              />
            </Card>
          )}
        </div>
        <aside>
          <Card className="capacity-card">
            <h2>Plan balance</h2>
            <div className="capacity-bar">
              <span
                style={{
                  width: `${Math.min(100, (plan.totalMinutes / data.profile.studyMinutes) * 100)}%`
                }}
              />
            </div>
            <div className="capacity-values">
              <span>Planned</span>
              <strong>
                {plan.totalMinutes} / {data.profile.studyMinutes} min
              </strong>
            </div>
            <p>
              {plan.totalMinutes <= data.profile.studyMinutes
                ? "This workload is within your sustainable daily capacity."
                : "Consider moving one optional task."}
            </p>
          </Card>
          <Card>
            <h2>Not planned today</h2>
            <div className="deferred-list">
              {plan.deferred.slice(0, 4).map((task) => (
                <div key={task.id}>
                  <span>{task.title}</span>
                  <small>{task.estimateMinutes} min · did not fit today</small>
                </div>
              ))}
              {plan.postponed.slice(0, 4).map((task) => (
                <div key={task.id}>
                  <span>{task.title}</span>
                  <small>
                    {task.status === "blocked"
                      ? "You marked this blocked"
                      : task.deferredUntil
                        ? `Moved to ${format(new Date(`${task.deferredUntil}T12:00:00`), "d MMM")}`
                        : "Moved to a later day"}
                  </small>
                  <button className="button ghost small" onClick={() => bringBack(task.id)}>
                    Bring back to today
                  </button>
                </div>
              ))}
              {!plan.deferred.length && !plan.postponed.length && (
                <p className="muted">No extra tasks are waiting.</p>
              )}
            </div>
          </Card>
        </aside>
      </div>
      {adding && <AddTaskModal onClose={() => setAdding(false)} />}
    </div>
  );
}

function AddTaskModal({ onClose }: { onClose: () => void }) {
  const { update } = useApp();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<TaskKind>("assignment");
  const [estimate, setEstimate] = useState(30);
  const [deadline, setDeadline] = useState("");

  const add = () => {
    if (!title.trim()) return;
    update((draft) => {
      draft.tasks.push({
        id: createId(),
        title: title.trim(),
        kind,
        dueDate: deadline || undefined,
        estimateMinutes: estimate,
        priority: kind === "exam" ? 5 : 3,
        importance: kind === "assignment" || kind === "exam" ? 5 : 3,
        splittable: true,
        optional: kind === "career" || kind === "personal",
        status: "planned",
        createdAt: new Date().toISOString()
      });
      return draft;
    });
    onClose();
  };

  return (
    <Modal title="Add a university or learning task" onClose={onClose}>
      <div className="form-stack">
        <label>
          Task title
          <input
            autoFocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="For example, finish calculus worksheet"
          />
        </label>
        <div className="form-grid">
          <label>
            Type
            <select value={kind} onChange={(event) => setKind(event.target.value as TaskKind)}>
              <option value="assignment">Assignment</option>
              <option value="study">Study</option>
              <option value="revision">Revision</option>
              <option value="lab">Lab</option>
              <option value="exam">Exam</option>
              <option value="project">Project</option>
              <option value="career">Career learning</option>
            </select>
          </label>
          <label>
            Estimated time
            <select value={estimate} onChange={(event) => setEstimate(Number(event.target.value))}>
              {[15, 25, 30, 45, 60, 90, 120].map((minutes) => (
                <option key={minutes} value={minutes}>
                  {minutes} minutes
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Deadline (optional)
          <input
            type="date"
            value={deadline}
            onChange={(event) => setDeadline(event.target.value)}
          />
        </label>
        <div className="gentle-note">
          <CalendarPlus size={18} /> The planner will place this task without exceeding your normal
          daily limit.
        </div>
        <div className="modal-actions">
          <button className="button ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="button primary" onClick={add} disabled={!title.trim()}>
            Add task
          </button>
        </div>
      </div>
    </Modal>
  );
}
