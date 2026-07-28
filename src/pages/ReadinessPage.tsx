import { Check, ChevronRight, Circle, Lock, ShieldCheck } from "lucide-react";
import { Badge, Card, PageHeader, Progress } from "../components/UI";
import { calculateReadiness, readinessLevels } from "../domain/readiness";
import { useApp } from "../store/AppContext";

export function ReadinessPage() {
  const { data, update } = useApp();
  const readiness = calculateReadiness(data.readiness);
  return (
    <div className="page">
      <PageHeader
        eyebrow="Evidence, not guesswork"
        title="Internship readiness"
        description="See exactly what you can demonstrate and what to practise next."
      />
      <Card className="readiness-hero">
        <div className="readiness-main">
          <span className="soft-icon large">
            <ShieldCheck />
          </span>
          <div>
            <Badge tone="info">Current level</Badge>
            <h2>{readiness.level}</h2>
            <p>
              {readiness.met} of {readiness.total} foundation requirements have evidence.
            </p>
          </div>
        </div>
        <div className="readiness-meter">
          <Progress value={readiness.percentage} label="Evidence completeness" />
          <small>This percentage is for navigation, not an employability score.</small>
        </div>
      </Card>
      <Card className="ladder-card">
        <h2>Readiness ladder</h2>
        <div className="readiness-ladder">
          {readinessLevels.map((level, index) => {
            const current = level === readiness.level;
            const unlocked = index <= readinessLevels.indexOf(readiness.level);
            return (
              <div key={level} className={current ? "current" : unlocked ? "unlocked" : ""}>
                <span>{unlocked ? <Check /> : <Lock />}</span>
                <strong>{level}</strong>
                {current && <Badge tone="info">You are here</Badge>}
              </div>
            );
          })}
        </div>
      </Card>
      <div className="readiness-columns">
        <Card>
          <div className="card-title-row">
            <div>
              <p className="eyebrow">Evidence checklist</p>
              <h2>What you can show</h2>
            </div>
          </div>
          <div className="requirement-list">
            {data.readiness.map((requirement) => (
              <button
                key={requirement.id}
                onClick={() =>
                  update((draft) => {
                    const found = draft.readiness.find((item) => item.id === requirement.id);
                    if (found) found.met = !found.met;
                    return draft;
                  })
                }
              >
                {requirement.met ? <Check className="success-icon" /> : <Circle />}
                <span>
                  <strong>{requirement.area}</strong>
                  <small>{requirement.label}</small>
                </span>
                <ChevronRight />
              </button>
            ))}
          </div>
        </Card>
        <Card className="next-actions-card">
          <p className="eyebrow">Focus next</p>
          <h2>Your next three actions</h2>
          {readiness.nextActions.map((action, index) => (
            <div key={action.id} className="numbered-action">
              <span>{index + 1}</span>
              <div>
                <strong>{action.area}</strong>
                <p>{action.label}</p>
              </div>
            </div>
          ))}
          {!readiness.nextActions.length && (
            <p>
              All current gates have evidence. Add stronger projects and interview evidence next.
            </p>
          )}
          <div className="estimate-note">
            A readiness date will appear only after there is enough weekly progress evidence.
            <strong>This is an estimate, not a guarantee.</strong>
          </div>
        </Card>
      </div>
    </div>
  );
}
