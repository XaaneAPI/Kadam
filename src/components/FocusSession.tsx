import { HelpCircle, Pause, Play, Square } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { nextMasteryState } from "../domain/mastery";
import type { StudyTask } from "../domain/types";
import { createId } from "../lib/id";
import { useApp } from "../store/AppContext";
import { Modal } from "./UI";

type Outcome = "yes" | "partly" | "no";

export function FocusSession({ task, onClose }: { task: StudyTask | null; onClose: () => void }) {
  const { data, update } = useApp();
  const selected = task ?? data.tasks.find((item) => item.status !== "completed") ?? null;
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [notes, setNotes] = useState("");
  const [difficulty, setDifficulty] = useState(2);
  const [independent, setIndependent] = useState(true);
  const [outcome, setOutcome] = useState<Outcome>("yes");
  const [confusion, setConfusion] = useState("");

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const time = useMemo(() => {
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, [elapsed]);

  if (!selected) {
    return (
      <Modal title="Focus session" onClose={onClose}>
        <p>Add a task before starting a focus session.</p>
      </Modal>
    );
  }

  const recordSession = (status: StudyTask["status"], evidenceOutcome: Outcome | "stuck") => {
    update((draft) => {
      const found = draft.tasks.find((item) => item.id === selected.id);
      if (found) found.status = status;

      // Finishing a session is evidence, not automatic mastery. Only work the student
      // actually completed moves a topic forward.
      const topic = selected.topicId
        ? draft.mastery.find((item) => item.topicId === selected.topicId)
        : undefined;
      if (topic && evidenceOutcome === "yes") {
        topic.evidence.push({
          kind: independent ? "independent_exercise" : "guided_practice",
          passed: true,
          recordedAt: new Date().toISOString()
        });
        topic.state = nextMasteryState(topic.state, topic.evidence);
      }

      const combinedNotes = [notes.trim(), confusion.trim() && `Confusing: ${confusion.trim()}`]
        .filter(Boolean)
        .join("\n");

      draft.sessions.push({
        id: createId(),
        taskId: selected.id,
        taskTitle: selected.title,
        focusedMinutes: Math.max(1, Math.round(elapsed / 60)),
        difficulty,
        independent: evidenceOutcome === "yes" && independent,
        notes: combinedNotes,
        completedAt: new Date().toISOString()
      });
      return draft;
    });
    onClose();
  };

  const save = () =>
    recordSession(
      outcome === "yes" ? "completed" : outcome === "partly" ? "partially_completed" : "planned",
      outcome
    );

  /** "I'm stuck" keeps the work honest: it records the time and marks the task blocked. */
  const markStuck = () => recordSession("blocked", "stuck");

  return (
    <Modal title={finishing ? "Finish your session" : "Focus session"} onClose={onClose}>
      {!finishing ? (
        <div className="focus-session">
          <BadgeLine text={selected.subject ?? selected.kind} />
          <h3>{selected.title}</h3>
          <p className="muted">One small step at a time. Your notes are saved with this session.</p>
          <div className="timer-display" aria-live="polite">
            {time}
          </div>
          <textarea
            aria-label="Distraction-free notes"
            placeholder="Quick notes or something that confused you…"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
          <div className="focus-actions">
            <button className="button secondary" onClick={() => setRunning((value) => !value)}>
              {running ? <Pause size={18} /> : <Play size={18} />}
              {running ? "Pause" : elapsed ? "Continue" : "Start"}
            </button>
            <button className="button primary" onClick={() => setFinishing(true)}>
              <Square size={17} /> Finish
            </button>
            <button
              className="button ghost"
              onClick={markStuck}
              title="Save your time and come back to this later"
            >
              <HelpCircle size={17} /> I’m stuck
            </button>
          </div>
        </div>
      ) : (
        <div className="finish-form">
          <p>How did that session feel? This helps future plans stay realistic.</p>
          <fieldset className="outcome-choices">
            <legend>Did you finish this task?</legend>
            {(
              [
                ["yes", "Yes, it is done"],
                ["partly", "Partly — I made progress"],
                ["no", "Not yet — I will continue later"]
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                className={outcome === value ? "choice-row active" : "choice-row"}
                aria-pressed={outcome === value}
                onClick={() => setOutcome(value)}
              >
                <span className="radio-dot" />
                <span>
                  <strong>{label}</strong>
                </span>
              </button>
            ))}
          </fieldset>
          <label>
            Difficulty
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(Number(event.target.value))}
            >
              <option value={1}>Easy</option>
              <option value={2}>Comfortable</option>
              <option value={3}>Challenging</option>
              <option value={4}>Very difficult</option>
            </select>
          </label>
          <label className="check-row">
            <input
              type="checkbox"
              checked={independent}
              onChange={(event) => setIndependent(event.target.checked)}
            />
            I could do the work without step-by-step help
          </label>
          <label>
            What confused you? (optional)
            <textarea
              value={confusion}
              onChange={(event) => setConfusion(event.target.value)}
              placeholder="Anything you want to revisit tomorrow"
              rows={2}
            />
          </label>
          <div className="modal-actions">
            <button className="button ghost" onClick={() => setFinishing(false)}>
              Back
            </button>
            <button className="button primary" onClick={save}>
              Save session
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function BadgeLine({ text }: { text: string }) {
  return <span className="badge badge-info">{text}</span>;
}
