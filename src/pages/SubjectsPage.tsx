import { BookOpen, Plus } from "lucide-react";
import { useState } from "react";
import { Card, EmptyState, Modal, PageHeader, Progress } from "../components/UI";
import type { Subject } from "../domain/types";
import { createId } from "../lib/id";
import { useApp } from "../store/AppContext";

export function SubjectsPage() {
  const { data, update } = useApp();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [openSubjectId, setOpenSubjectId] = useState<string | null>(null);
  const openSubject = data.subjects.find((subject) => subject.id === openSubjectId) ?? null;

  const add = () => {
    if (!name.trim()) return;
    update((draft) => {
      draft.subjects.push({
        id: createId(),
        name: name.trim(),
        code: code.trim(),
        color: "#5b67d6",
        progress: 0,
        nextTopic: "Add the first unit or topic"
      });
      return draft;
    });
    setAdding(false);
    setName("");
    setCode("");
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="University"
        title="Subjects"
        description="Add your actual syllabus gradually. Nothing here is based on an unverified college syllabus."
        actions={
          <button className="button primary" onClick={() => setAdding(true)}>
            <Plus size={18} /> Add subject
          </button>
        }
      />
      {data.subjects.length ? (
        <div className="subject-grid">
          {data.subjects.map((subject) => (
            <Card key={subject.id} className="subject-card">
              <span
                className="subject-icon"
                style={{ background: `${subject.color}18`, color: subject.color }}
              >
                <BookOpen />
              </span>
              <div>
                <span className="subject-code">{subject.code || "SEMESTER SUBJECT"}</span>
                <h2>{subject.name}</h2>
                <p>Next step: {subject.nextTopic}</p>
              </div>
              <Progress value={subject.progress} label="Progress" />
              <button className="button secondary" onClick={() => setOpenSubjectId(subject.id)}>
                Open subject
              </button>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            title="No subjects have been added yet"
            description="Add your first-semester subjects so the app can include university work in your daily plan."
            action={
              <button className="button primary" onClick={() => setAdding(true)}>
                Add your first subject
              </button>
            }
          />
        </Card>
      )}
      {openSubject && (
        <SubjectDetail subject={openSubject} onClose={() => setOpenSubjectId(null)} />
      )}
      {adding && (
        <Modal title="Add a subject" onClose={() => setAdding(false)}>
          <div className="form-stack">
            <label>
              Subject name
              <input
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Engineering Mathematics"
              />
            </label>
            <label>
              Subject code (optional)
              <input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="MTH101"
              />
            </label>
            <div className="gentle-note">
              You can add units, topics, labs, credits, and exam weight after creating the subject.
            </div>
            <div className="modal-actions">
              <button className="button ghost" onClick={() => setAdding(false)}>
                Cancel
              </button>
              <button className="button primary" disabled={!name.trim()} onClick={add}>
                Add subject
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/**
 * The subject workspace a student reaches from "Open subject": what to do next,
 * how far along they are, and the university work already linked to this subject.
 */
function SubjectDetail({ subject, onClose }: { subject: Subject; onClose: () => void }) {
  const { data, update } = useApp();
  const [nextTopic, setNextTopic] = useState(subject.nextTopic);
  const [newTask, setNewTask] = useState("");
  const tasks = data.tasks.filter((task) => task.subject === subject.name);

  const patch = (recipe: (target: Subject) => void) =>
    update((draft) => {
      const found = draft.subjects.find((item) => item.id === subject.id);
      if (found) recipe(found);
      return draft;
    });

  const addSubjectTask = () => {
    const title = newTask.trim();
    if (!title) return;
    update((draft) => {
      draft.tasks.push({
        id: createId(),
        title,
        kind: "study",
        subject: subject.name,
        estimateMinutes: 30,
        priority: 3,
        importance: 4,
        splittable: true,
        optional: false,
        status: "planned",
        createdAt: new Date().toISOString()
      });
      return draft;
    });
    setNewTask("");
  };

  return (
    <Modal title={subject.name} onClose={onClose} wide>
      <div className="form-stack">
        <Progress value={subject.progress} label="Subject progress" />
        <label>
          How far through this subject are you?
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={subject.progress}
            onChange={(event) => {
              const value = Number(event.target.value);
              patch((draft) => {
                draft.progress = value;
              });
            }}
          />
        </label>
        <label>
          Next step in this subject
          <input
            value={nextTopic}
            onChange={(event) => setNextTopic(event.target.value)}
            onBlur={() =>
              patch((draft) => {
                draft.nextTopic = nextTopic.trim() || "Add the first unit or topic";
              })
            }
            placeholder="For example, finish Unit 1 exercises"
          />
        </label>

        <div>
          <h3>Work linked to this subject</h3>
          {tasks.length ? (
            <ul className="subject-task-list">
              {tasks.map((task) => (
                <li key={task.id}>
                  <span>{task.title}</span>
                  <small>
                    {task.estimateMinutes} min
                    {task.status === "completed" ? " · completed" : ""}
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">
              No tasks are linked yet. Add one below and it will appear in your daily plan.
            </p>
          )}
        </div>

        <label>
          Add a task for this subject
          <input
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addSubjectTask();
              }
            }}
            placeholder="For example, revise Unit 1"
          />
        </label>
        <div className="modal-actions">
          <button className="button ghost" onClick={onClose}>
            Close
          </button>
          <button className="button primary" disabled={!newTask.trim()} onClick={addSubjectTask}>
            <Plus size={17} /> Add task
          </button>
        </div>
      </div>
    </Modal>
  );
}
