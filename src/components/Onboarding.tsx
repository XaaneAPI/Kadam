import { ArrowLeft, ArrowRight, Check, Clock, GraduationCap, Sparkles } from "lucide-react";
import { useState } from "react";
import { startingPoint, type ComfortLevel } from "../domain/defaults";
import { createId } from "../lib/id";
import { useApp } from "../store/AppContext";
import { WhyThisMatters } from "./WhyThisMatters";

const steps = ["Welcome", "About you", "College", "Your time", "Starting point", "First plan"];

export function Onboarding() {
  const { data, update } = useApp();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState(data.profile);
  const [subject, setSubject] = useState("");
  const [comfort, setComfort] = useState<ComfortLevel>("new");

  // The tasks the student will actually start with, so the preview below and the
  // workspace they open cannot disagree.
  const start = startingPoint(comfort);

  const finish = () => {
    update((draft) => {
      draft.profile = profile;
      draft.onboarded = true;
      draft.tasks = start.tasks.map((task) => ({ ...task }));
      draft.mastery = start.mastery.map((topic) => ({ ...topic }));
      if (subject.trim()) {
        const id = createId();
        draft.subjects.push({
          id,
          name: subject.trim(),
          code: "",
          color: "#5b67d6",
          progress: 0,
          nextTopic: "Add your first topic"
        });
        draft.tasks.push({
          id: createId(),
          title: `Review the first topic in ${subject.trim()}`,
          kind: "study",
          subject: subject.trim(),
          estimateMinutes: 30,
          priority: 3,
          importance: 4,
          splittable: true,
          optional: false,
          status: "planned",
          createdAt: new Date().toISOString()
        });
      }
      return draft;
    });
  };

  return (
    <div className="onboarding-shell">
      <aside className="onboarding-aside">
        <div className="brand brand-onboarding">
          <span className="brand-mark">K</span>
          <span className="brand-copy">
            <strong>KadamOne</strong>
            <small>One clear step, every day</small>
          </span>
        </div>
        <ol className="step-list">
          {steps.map((label, index) => (
            <li key={label} className={index === step ? "active" : index < step ? "done" : ""}>
              <span>{index < step ? <Check size={16} /> : index + 1}</span>
              {label}
            </li>
          ))}
        </ol>
        <WhyThisMatters />
        <p className="privacy-note">
          Your information stays on this computer. No account is needed.
        </p>
      </aside>
      <main className="onboarding-main">
        <div className="onboarding-card">
          {step === 0 && (
            <div className="onboarding-content welcome-panel">
              <span className="hero-icon">
                <Sparkles />
              </span>
              <p className="eyebrow">A calm start</p>
              <h1>Let’s make university feel more manageable.</h1>
              <p>
                KadamOne turns your subjects, deadlines, and career goals into one realistic next
                step. You can change everything later.
              </p>
              <div className="welcome-points">
                <span>
                  <Clock /> A plan that fits your time
                </span>
                <span>
                  <GraduationCap /> Progress based on real practice
                </span>
              </div>
            </div>
          )}
          {step === 1 && (
            <div className="onboarding-content">
              <p className="eyebrow">About you</p>
              <h1>What should we call you?</h1>
              <p>We use this only to make your workspace feel like yours.</p>
              <label>
                Your name
                <input
                  autoFocus
                  value={profile.name}
                  onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                  placeholder="Type your name"
                />
              </label>
              <label>
                Current semester
                <select
                  value={profile.semester}
                  onChange={(event) =>
                    setProfile({ ...profile, semester: Number(event.target.value) })
                  }
                >
                  {Array.from({ length: 8 }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      Semester {index + 1}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {step === 2 && (
            <div className="onboarding-content">
              <p className="eyebrow">College and course</p>
              <h1>Tell us about your studies.</h1>
              <p>It is fine to leave anything blank and add it when you know more.</p>
              <label>
                College or university
                <input
                  value={profile.college}
                  onChange={(event) => setProfile({ ...profile, college: event.target.value })}
                  placeholder="Your college name"
                />
              </label>
              <div className="form-grid">
                <label>
                  Degree
                  <input
                    value={profile.degree}
                    onChange={(event) => setProfile({ ...profile, degree: event.target.value })}
                  />
                </label>
                <label>
                  Branch
                  <input
                    value={profile.branch}
                    onChange={(event) => setProfile({ ...profile, branch: event.target.value })}
                  />
                </label>
              </div>
              <label>
                Add one subject (optional)
                <input
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="For example, Engineering Mathematics"
                />
              </label>
            </div>
          )}
          {step === 3 && (
            <div className="onboarding-content">
              <p className="eyebrow">Your time</p>
              <h1>What is a realistic study day?</h1>
              <p>Choose what feels sustainable. A smaller plan you finish is more useful.</p>
              <div className="choice-grid">
                {[60, 90, 120, 180].map((minutes) => (
                  <button
                    key={minutes}
                    className={profile.studyMinutes === minutes ? "choice active" : "choice"}
                    onClick={() => setProfile({ ...profile, studyMinutes: minutes })}
                  >
                    <strong>{minutes < 120 ? `${minutes} min` : `${minutes / 60} hours`}</strong>
                    <span>per study day</span>
                  </button>
                ))}
              </div>
              <label>
                Preferred rest day
                <select
                  value={profile.restDay}
                  onChange={(event) => setProfile({ ...profile, restDay: event.target.value })}
                >
                  {[
                    "Sunday",
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday"
                  ].map((day) => (
                    <option key={day}>{day}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {step === 4 && (
            <div className="onboarding-content">
              <p className="eyebrow">Starting point</p>
              <h1>How familiar does computing feel?</h1>
              <p>There is no wrong answer. This only chooses a comfortable starting point.</p>
              <div className="stacked-choices">
                {(
                  [
                    [
                      "new",
                      "I’m completely new",
                      "Start with files, folders, and basic computer use."
                    ],
                    [
                      "some",
                      "I know the basics",
                      "Begin with programming ideas and simple exercises."
                    ],
                    ["coded", "I have tried coding", "Set up your tools and write a small program."]
                  ] as const
                ).map(([value, title, description]) => (
                  <button
                    key={value}
                    className={comfort === value ? "choice-row active" : "choice-row"}
                    aria-pressed={comfort === value}
                    onClick={() => setComfort(value)}
                  >
                    <span className="radio-dot" />
                    <span>
                      <strong>{title}</strong>
                      <small>{description}</small>
                    </span>
                  </button>
                ))}
              </div>
              <label>
                Current career direction
                <select
                  value={profile.careerInterest}
                  onChange={(event) =>
                    setProfile({ ...profile, careerInterest: event.target.value })
                  }
                >
                  <option>I do not know yet</option>
                  <option>Software development</option>
                  <option>Web development</option>
                  <option>Data and AI</option>
                  <option>Cybersecurity</option>
                </select>
              </label>
            </div>
          )}
          {step === 5 && (
            <div className="onboarding-content">
              <p className="eyebrow">Your first plan</p>
              <h1>You’re ready for a gentle first day.</h1>
              <p>
                This plan fits inside {profile.studyMinutes} minutes and can be edited at any time.
              </p>
              <div className="first-plan">
                {start.tasks.map((task) => (
                  <PlanPreview
                    key={task.id}
                    time={`${task.estimateMinutes} min`}
                    title={task.title}
                  />
                ))}
                {subject.trim() && (
                  <PlanPreview
                    time="30 min"
                    title={`Review the first topic in ${subject.trim()}`}
                  />
                )}
              </div>
              <div className="gentle-note">You do not need to complete everything perfectly.</div>
            </div>
          )}
          <footer className="onboarding-footer">
            <button
              className="button ghost"
              disabled={step === 0}
              onClick={() => setStep((value) => value - 1)}
            >
              <ArrowLeft size={18} /> Back
            </button>
            {step < steps.length - 1 ? (
              <button
                className="button primary"
                disabled={step === 1 && !profile.name.trim()}
                onClick={() => setStep((value) => value + 1)}
              >
                Continue <ArrowRight size={18} />
              </button>
            ) : (
              <button className="button primary" onClick={finish}>
                Open my workspace <ArrowRight size={18} />
              </button>
            )}
          </footer>
        </div>
      </main>
    </div>
  );
}

function PlanPreview({ time, title }: { time: string; title: string }) {
  return (
    <div>
      <span>{time}</span>
      <strong>{title}</strong>
      <Check size={18} />
    </div>
  );
}
