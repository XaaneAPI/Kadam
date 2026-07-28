import { EyeOff, Send, ShieldCheck, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import {
  cachedExplanation,
  createIncognitoSession,
  DisabledProvider,
  MockProvider
} from "../ai/tutor";
import { Badge, Card, PageHeader } from "../components/UI";
import { canConsume, consume } from "../domain/entitlements";
import { performanceBand } from "../domain/performance";
import type { LessonResponse } from "../ai/tutor";
import { createId } from "../lib/id";
import { useApp } from "../store/AppContext";

export function TutorPage() {
  const { data, update } = useApp();
  const [incognito, setIncognito] = useState(true);
  const [topic, setTopic] = useState("");
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(10);
  const [lesson, setLesson] = useState<LessonResponse | null>(null);
  const [notice, setNotice] = useState("");
  const session = useMemo(() => createIncognitoSession(), []);
  const provider = useMemo(
    () => (data.aiProvider === "mock" ? new MockProvider() : new DisabledProvider()),
    [data.aiProvider]
  );
  const band = performanceBand(score, total);

  const ask = async () => {
    const decision = canConsume(data.aiEntitlement, 1);
    if (!decision.allowed) {
      setNotice(
        data.aiProvider === "disabled"
          ? "AI is disabled. Your planner and academic tools remain fully available."
          : `This request is unavailable because of the ${decision.reason?.replaceAll("_", " ")}.`
      );
      return;
    }
    session.add("student", topic);
    try {
      const result = await cachedExplanation(provider, {
        topic,
        learnerLevel: band,
        language: data.profile.curriculumLanguage ?? "en",
        incognito
      });
      setLesson(result.lesson);
      session.add("tutor", result.lesson.explanation);
      setNotice(
        result.cached ? "Loaded a cached common explanation without another AI charge." : ""
      );
      update((draft) => {
        draft.aiEntitlement = consume(draft.aiEntitlement, 1);
        draft.aiUsage.push({
          id: createId(),
          provider: provider.type,
          unit: "basic_explanation",
          units: 1,
          createdAt: new Date().toISOString(),
          success: true,
          incognito
        });
        return draft;
      });
    } catch {
      setNotice("The AI tutor is unavailable. Nothing in your offline plan has stopped working.");
    }
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Optional hosted assistance"
        title="Tutor"
        description="AI can explain and practise with you, but it never decides permanent mastery."
        actions={
          <Badge tone={incognito ? "success" : "info"}>
            {incognito ? (
              <>
                <EyeOff /> Incognito
              </>
            ) : (
              "Standard session"
            )}
          </Badge>
        }
      />
      <div className="tutor-layout">
        <Card>
          <div className="incognito-panel">
            <ShieldCheck />
            <div>
              <strong>Incognito session</strong>
              <p>
                Messages stay only in volatile memory and clear when this page closes. Network
                transmission still occurs if a remote provider is enabled.
              </p>
            </div>
            <input
              aria-label="Use incognito session"
              type="checkbox"
              checked={incognito}
              onChange={(event) => setIncognito(event.target.checked)}
            />
          </div>
          <div className="performance-inputs">
            <label>
              Latest score
              <input
                type="number"
                min={0}
                max={total}
                value={score}
                onChange={(event) => setScore(Number(event.target.value))}
              />
            </label>
            <label>
              Questions
              <input
                type="number"
                min={1}
                value={total}
                onChange={(event) => setTotal(Math.max(1, Number(event.target.value)))}
              />
            </label>
            <div>
              <small>Deterministic support band</small>
              <strong>{band}</strong>
            </div>
          </div>
          <label>
            What would you like explained?
            <textarea
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="For example, explain database joins with a small table"
            />
          </label>
          <button className="button primary" disabled={!topic.trim()} onClick={() => void ask()}>
            <Send /> Ask tutor · 1 explanation unit
          </button>
          {notice && <div className="alert alert-info">{notice}</div>}
        </Card>
        <Card className="wallet-card">
          <Sparkles />
          <p className="eyebrow">AI allowance</p>
          <h2>{data.aiEntitlement.remainingUnits} units remaining</h2>
          <p>
            Used today: {data.aiEntitlement.usedToday} of {data.aiEntitlement.dailyLimit}. No
            feature outside this tutor requires credits.
          </p>
          <button
            className="button secondary"
            onClick={() =>
              update((draft) => {
                draft.aiProvider = draft.aiProvider === "mock" ? "disabled" : "mock";
                draft.aiEntitlement =
                  draft.aiProvider === "mock"
                    ? { ...draft.aiEntitlement, mode: "introductory", remainingUnits: 10 }
                    : { ...draft.aiEntitlement, mode: "disabled" };
                return draft;
              })
            }
          >
            {data.aiProvider === "mock" ? "Disable development tutor" : "Enable development tutor"}
          </button>
        </Card>
      </div>
      {lesson && (
        <Card className="lesson-card">
          <Badge tone="info">{lesson.learnerLevel}</Badge>
          <h2>{lesson.topic}</h2>
          <p>{lesson.explanation}</p>
          <h3>Why it matters</h3>
          <p>{lesson.whyItMatters}</p>
          <h3>Step by step</h3>
          <ol>
            {lesson.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <h3>Worked example</h3>
          <p>{lesson.workedExample}</p>
          <div className="practice-grid">
            <div>
              <strong>Basic practice</strong>
              <p>{lesson.basicPractice}</p>
            </div>
            <div>
              <strong>Guided application</strong>
              <p>{lesson.guidedApplication}</p>
            </div>
            <div>
              <strong>Independent challenge</strong>
              <p>{lesson.independentChallenge}</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
