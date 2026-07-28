import { Check, ChevronRight, Lock, PlayCircle } from "lucide-react";
import { useState } from "react";
import { Badge, Card, PageHeader, Progress } from "../components/UI";
import { nextMasteryState } from "../domain/mastery";
import type { MasteryEvidence } from "../domain/types";
import { useApp } from "../store/AppContext";

const stages = [
  {
    title: "Computer confidence",
    description: "Feel comfortable with the laptop, files, apps, and safe browsing.",
    topics: [
      "Files and folders",
      "Downloads and compressed files",
      "Keyboard shortcuts",
      "Basic troubleshooting"
    ]
  },
  {
    title: "Programming foundations",
    description: "Learn how instructions become useful computer programs.",
    topics: [
      "What is a program?",
      "Variables and data types",
      "Conditions and loops",
      "Functions",
      "Arrays and strings",
      "Debugging"
    ]
  },
  {
    title: "Developer foundations",
    description: "Use the everyday tools that developers rely on.",
    topics: ["Code editor", "Terminal basics", "Git and GitHub", "Reading errors", "Basic testing"]
  },
  {
    title: "Core CSE foundations",
    description: "Connect university theory with practical software skills.",
    topics: ["Data structures", "Algorithms", "Databases", "Operating systems", "Computer networks"]
  }
];

export function RoadmapPage() {
  const { data, update } = useApp();
  const [tab, setTab] = useState<"career" | "university">("career");
  const progressed = data.mastery.filter((item) => item.state !== "not_started").length;

  const advance = (topic: string) => {
    update((draft) => {
      let found = draft.mastery.find((item) => item.topic === topic);
      if (!found) {
        found = {
          topicId: topic.toLowerCase().replaceAll(" ", "-"),
          topic,
          state: "not_started",
          evidence: []
        };
        draft.mastery.push(found);
      }
      const evidence: MasteryEvidence =
        found.state === "introduced"
          ? { kind: "guided_practice", passed: true, recordedAt: new Date().toISOString() }
          : found.state === "practised_guided"
            ? { kind: "independent_exercise", passed: true, recordedAt: new Date().toISOString() }
            : found.state === "solved_independently"
              ? { kind: "delayed_review", passed: true, recordedAt: new Date().toISOString() }
              : { kind: "project_use", passed: true, recordedAt: new Date().toISOString() };
      if (found.state !== "not_started") found.evidence.push(evidence);
      found.state = nextMasteryState(found.state, found.evidence);
      return draft;
    });
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Your learning path"
        title="Roadmap"
        description="See what comes next without being overwhelmed by everything at once."
      />
      <div className="tabs" role="tablist">
        <button className={tab === "career" ? "active" : ""} onClick={() => setTab("career")}>
          Career foundations
        </button>
        <button
          className={tab === "university" ? "active" : ""}
          onClick={() => setTab("university")}
        >
          University
        </button>
      </div>
      {tab === "career" ? (
        <>
          <Card className="roadmap-summary">
            <div>
              <p className="eyebrow">Foundation curriculum · Version 1</p>
              <h2>Build confidence before complexity</h2>
              <p>
                This editable path starts at the beginning and unlocks deeper CSE topics gradually.
              </p>
            </div>
            <div className="roadmap-progress">
              <strong>{progressed}</strong>
              <span>topics started</span>
            </div>
          </Card>
          <div className="roadmap-stages">
            {stages.map((stage, stageIndex) => (
              <Card className="stage-card" key={stage.title}>
                <div className="stage-index">0{stageIndex}</div>
                <div className="stage-content">
                  <Badge tone={stageIndex === 0 ? "info" : "neutral"}>
                    {stageIndex === 0 ? "Current stage" : "Up next"}
                  </Badge>
                  <h2>{stage.title}</h2>
                  <p>{stage.description}</p>
                  <div className="topic-list">
                    {stage.topics.map((topic) => {
                      const mastery = data.mastery.find((item) => item.topic === topic);
                      return (
                        <button
                          key={topic}
                          onClick={() => advance(topic)}
                          title="Record the next evidence step"
                        >
                          <span
                            className={
                              mastery?.state && mastery.state !== "not_started"
                                ? "topic-state started"
                                : "topic-state"
                            }
                          >
                            {mastery?.state && mastery.state !== "not_started" ? (
                              <Check />
                            ) : stageIndex > 1 ? (
                              <Lock />
                            ) : (
                              <PlayCircle />
                            )}
                          </span>
                          <span>
                            <strong>{topic}</strong>
                            <small>{mastery?.state.replaceAll("_", " ") ?? "not started"}</small>
                          </span>
                          <ChevronRight />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <Card>
          {data.subjects.length ? (
            <div className="subject-roadmap">
              {data.subjects.map((subject) => (
                <div key={subject.id}>
                  <div>
                    <h2>{subject.name}</h2>
                    <p>Next: {subject.nextTopic}</p>
                  </div>
                  <Progress value={subject.progress} label="Subject progress" />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No university subjects yet</h3>
              <p>
                Add your real subjects on the Subjects page. The app never assumes an unverified
                syllabus.
              </p>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
