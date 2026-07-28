import { BellOff, Volume2, VolumeX } from "lucide-react";
import { useMemo, useState } from "react";
import { canSpeak, companionMessage } from "../domain/companion";
import { useApp } from "../store/AppContext";
import { todayIso } from "../lib/clock";

export function Companion() {
  const { data, update } = useApp();
  const [expanded, setExpanded] = useState(true);
  const today = todayIso();
  const message = useMemo(() => companionMessage(data, today), [data, today]);

  if (!data.companion.enabled) return null;

  const speak = () => {
    if (!canSpeak(data) || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message.text);
    utterance.volume = data.companion.volume;
    utterance.rate = data.companion.rate;
    const voice = window.speechSynthesis
      .getVoices()
      .find((item) => item.name === data.companion.voiceName);
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  };

  const muteHour = () =>
    update((draft) => {
      draft.companion.mutedUntil = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      return draft;
    });

  const muteUntilTomorrow = () =>
    update((draft) => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(7, 0, 0, 0);
      draft.companion.mutedUntil = tomorrow.toISOString();
      return draft;
    });

  return (
    <aside
      className={`companion companion-${message.state} ${expanded ? "" : "collapsed"}`}
      aria-label="Study companion"
    >
      <button
        className="companion-avatar"
        onClick={() => setExpanded((value) => !value)}
        aria-label={expanded ? "Hide companion message" : "Show companion message"}
      >
        <CompanionFace state={message.state} reducedMotion={data.companion.reducedMotion} />
      </button>
      {expanded && (
        <div className="companion-bubble" aria-live="polite">
          <strong>{message.state.replaceAll("_", " ")}</strong>
          <p>{message.text}</p>
          <div>
            <button onClick={speak} disabled={!canSpeak(data)} aria-label="Read message aloud">
              {canSpeak(data) ? <Volume2 /> : <VolumeX />} Read aloud
            </button>
            <button onClick={muteHour}>
              <BellOff /> Mute 1 hour
            </button>
            <button onClick={muteUntilTomorrow}>
              <BellOff /> Until tomorrow
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}

function CompanionFace({ state, reducedMotion }: { state: string; reducedMotion: boolean }) {
  return (
    <svg
      className={reducedMotion ? "avatar-svg reduced" : "avatar-svg"}
      viewBox="0 0 96 96"
      role="img"
      aria-label={`Companion is ${state.replaceAll("_", " ")}`}
    >
      <defs>
        <linearGradient id="body" x1="0" x2="1">
          <stop stopColor="#717be8" />
          <stop offset="1" stopColor="#5661c9" />
        </linearGradient>
      </defs>
      <path
        d="M23 31c0-14 11-25 25-25s25 11 25 25v5c9 7 14 17 14 29 0 14-11 25-25 25H34C20 90 9 79 9 65c0-12 5-22 14-29v-5z"
        fill="url(#body)"
      />
      <path
        d="M28 31c0-10 9-18 20-18s20 8 20 18v18c0 10-9 18-20 18s-20-8-20-18V31z"
        fill="#f7d7c6"
      />
      <path
        d="M27 34c1-16 8-24 22-24 13 0 21 9 21 24-8-1-14-5-18-11-6 7-14 11-25 11z"
        fill="#29304f"
      />
      <circle cx="39" cy="42" r="2.5" fill="#29304f" />
      <circle cx="58" cy="42" r="2.5" fill="#29304f" />
      <path
        d={state === "task_completed" ? "M40 53c5 6 11 6 16 0" : "M42 54c4 2 8 2 12 0"}
        fill="none"
        stroke="#9b5362"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle
        className="avatar-status"
        cx="76"
        cy="17"
        r="8"
        fill={state === "overdue_work" ? "#d06a60" : "#5fb888"}
      />
    </svg>
  );
}
