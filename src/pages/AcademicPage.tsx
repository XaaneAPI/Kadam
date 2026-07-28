import { AlertTriangle, BookMarked, GraduationCap, Percent, Plus } from "lucide-react";
import { useState } from "react";
import { Badge, Card, EmptyState, PageHeader, Progress } from "../components/UI";
import {
  attendancePercent,
  calculateSgpa,
  classesNeededForTarget,
  gradeFor,
  safeAbsences
} from "../domain/academic";
import { createId } from "../lib/id";
import { useApp } from "../store/AppContext";

export function AcademicPage() {
  const { data, update } = useApp();
  const [tab, setTab] = useState<"attendance" | "marks" | "exam">("attendance");
  const [subjectId, setSubjectId] = useState(data.subjects[0]?.id ?? "");
  const subjectName = (id: string) =>
    data.subjects.find((subject) => subject.id === id)?.name ?? "Subject";

  const addAttendance = () => {
    if (!subjectId || data.attendance.some((item) => item.subjectId === subjectId)) return;
    update((draft) => {
      draft.attendance.push({
        id: createId(),
        subjectId,
        attended: 0,
        total: 0,
        targetPercent: 75
      });
      return draft;
    });
  };

  const addMark = () => {
    if (!subjectId || data.marks.some((item) => item.subjectId === subjectId)) return;
    update((draft) => {
      draft.marks.push({
        id: createId(),
        subjectId,
        internal: 0,
        external: 0,
        maximum: 100,
        credits: 3
      });
      return draft;
    });
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Free academic tools"
        title="Academic record"
        description="Track attendance, marks, credits, and exam risk without sending data anywhere."
        actions={
          <label className="compact-select">
            Subject
            <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)}>
              <option value="">Choose a subject</option>
              {data.subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </label>
        }
      />
      <div className="tabs" role="tablist">
        <button
          className={tab === "attendance" ? "active" : ""}
          onClick={() => setTab("attendance")}
        >
          <Percent /> Attendance
        </button>
        <button className={tab === "marks" ? "active" : ""} onClick={() => setTab("marks")}>
          <GraduationCap /> Marks & SGPA
        </button>
        <button className={tab === "exam" ? "active" : ""} onClick={() => setTab("exam")}>
          <BookMarked /> Exam mode
        </button>
      </div>

      {!data.subjects.length ? (
        <Card>
          <EmptyState
            title="Add subjects first"
            description="Attendance and marks are connected to your real subjects. Add them on the Subjects page."
          />
        </Card>
      ) : tab === "attendance" ? (
        <>
          <div className="academic-actions">
            <button className="button primary" disabled={!subjectId} onClick={addAttendance}>
              <Plus /> Track selected subject
            </button>
          </div>
          <div className="academic-grid">
            {data.attendance.map((record) => {
              const percent = attendancePercent(record);
              const needed = classesNeededForTarget(record);
              return (
                <Card key={record.id}>
                  <div className="card-title-row">
                    <div>
                      <p className="eyebrow">Attendance</p>
                      <h2>{subjectName(record.subjectId)}</h2>
                    </div>
                    <Badge tone={percent >= record.targetPercent ? "success" : "warning"}>
                      {percent}%
                    </Badge>
                  </div>
                  <Progress value={percent} label="Classes attended" />
                  <div className="attendance-controls">
                    <label>
                      Attended
                      <input
                        type="number"
                        min={0}
                        max={record.total}
                        value={record.attended}
                        onChange={(event) =>
                          update((draft) => {
                            const found = draft.attendance.find((item) => item.id === record.id);
                            if (found)
                              found.attended = Math.max(
                                0,
                                Math.min(found.total, Number(event.target.value))
                              );
                            return draft;
                          })
                        }
                      />
                    </label>
                    <label>
                      Total classes
                      <input
                        type="number"
                        min={0}
                        value={record.total}
                        onChange={(event) =>
                          update((draft) => {
                            const found = draft.attendance.find((item) => item.id === record.id);
                            if (found) {
                              found.total = Math.max(0, Number(event.target.value));
                              found.attended = Math.min(found.attended, found.total);
                            }
                            return draft;
                          })
                        }
                      />
                    </label>
                    <label>
                      Target %
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={record.targetPercent}
                        onChange={(event) =>
                          update((draft) => {
                            const found = draft.attendance.find((item) => item.id === record.id);
                            if (found)
                              found.targetPercent = Math.max(
                                1,
                                Math.min(100, Number(event.target.value))
                              );
                            return draft;
                          })
                        }
                      />
                    </label>
                  </div>
                  <div
                    className={
                      percent >= record.targetPercent ? "gentle-note" : "alert alert-warning"
                    }
                  >
                    {percent >= record.targetPercent ? (
                      `At the current target you can miss ${safeAbsences(record)} more ${safeAbsences(record) === 1 ? "class" : "classes"} safely.`
                    ) : (
                      <>
                        <AlertTriangle /> Attend{" "}
                        {Number.isFinite(needed) ? needed : "all remaining"} consecutive classes to
                        reach the target.
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      ) : tab === "marks" ? (
        <>
          <Card className="sgpa-banner">
            <span className="soft-icon large">
              <GraduationCap />
            </span>
            <div>
              <p className="eyebrow">Current calculated SGPA</p>
              <strong>{calculateSgpa(data.marks, data.gradeRules).toFixed(2)}</strong>
              <p>Uses your editable credit-weighted grading rules.</p>
            </div>
            <button className="button primary" disabled={!subjectId} onClick={addMark}>
              <Plus /> Add selected subject
            </button>
          </Card>
          <div className="academic-grid">
            {data.marks.map((mark) => {
              const grade = gradeFor(mark, data.gradeRules);
              return (
                <Card key={mark.id}>
                  <div className="card-title-row">
                    <h2>{subjectName(mark.subjectId)}</h2>
                    <Badge tone={grade.points ? "info" : "danger"}>
                      {grade.letter} · {grade.points} points
                    </Badge>
                  </div>
                  <div className="attendance-controls">
                    <label>
                      Internal
                      <input
                        type="number"
                        value={mark.internal}
                        onChange={(event) =>
                          patchMark(update, mark.id, "internal", event.target.value)
                        }
                      />
                    </label>
                    <label>
                      External
                      <input
                        type="number"
                        value={mark.external}
                        onChange={(event) =>
                          patchMark(update, mark.id, "external", event.target.value)
                        }
                      />
                    </label>
                    <label>
                      Maximum
                      <input
                        type="number"
                        min={1}
                        value={mark.maximum}
                        onChange={(event) =>
                          patchMark(update, mark.id, "maximum", event.target.value)
                        }
                      />
                    </label>
                    <label>
                      Credits
                      <input
                        type="number"
                        min={0}
                        value={mark.credits}
                        onChange={(event) =>
                          patchMark(update, mark.id, "credits", event.target.value)
                        }
                      />
                    </label>
                  </div>
                  <Progress value={grade.percentage} label="Score" />
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <ExamMode />
      )}
    </div>
  );
}

function patchMark(
  update: ReturnType<typeof useApp>["update"],
  id: string,
  field: "internal" | "external" | "maximum" | "credits",
  value: string
) {
  update((draft) => {
    const mark = draft.marks.find((item) => item.id === id);
    if (mark) mark[field] = Math.max(field === "maximum" ? 1 : 0, Number(value));
    return draft;
  });
}

function ExamMode() {
  const { data, update } = useApp();
  const weak = data.subjects.filter((subject) => subject.progress < 60);
  return (
    <div className="exam-layout">
      <Card className="exam-mode-card">
        <Badge tone={data.examMode ? "warning" : "neutral"}>
          {data.examMode ? "Exam mode active" : "Normal planning"}
        </Badge>
        <h2>Protect revision time without sacrificing sleep.</h2>
        <p>
          Exam mode raises university revision priority and pauses optional career tasks. It never
          increases your configured hard workload limit.
        </p>
        <button
          className="button primary"
          onClick={() =>
            update((draft) => {
              draft.examMode = !draft.examMode;
              return draft;
            })
          }
        >
          {data.examMode ? "Return to normal plan" : "Start exam mode"}
        </button>
      </Card>
      <Card>
        <p className="eyebrow">High-risk subjects</p>
        <h2>Review first</h2>
        {weak.length ? (
          weak.map((subject) => (
            <div className="risk-row" key={subject.id}>
              <span>{subject.name}</span>
              <Badge tone="warning">{subject.progress}% covered</Badge>
            </div>
          ))
        ) : (
          <p>No subject is currently below 60% coverage.</p>
        )}
      </Card>
    </div>
  );
}
