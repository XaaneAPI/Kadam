import {
  Bell,
  Database,
  Download,
  FolderOpen,
  Moon,
  Shield,
  Smartphone,
  Sparkles,
  UserRound,
  Volume2
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Badge, Card, PageHeader } from "../components/UI";
import type { AppData } from "../domain/types";
import { defaultData } from "../domain/defaults";
import {
  PRO_BILLING_PERIOD,
  PRO_PRICE_PAISE,
  formatPaise,
  priceAfterDiscount,
  redeemCode
} from "../domain/licence";
import { UPI_VPA, buildPaymentRequest, type PaymentRequest } from "../domain/payment";
import { isDesktop } from "../lib/desktop";
import { exportData, mergeSaved, openAppFolder, resetLocalData } from "../lib/storage";
import { useApp } from "../store/AppContext";

export function SettingsPage() {
  const { data, update, replace } = useApp();
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const refresh = () => setVoices(window.speechSynthesis.getVoices());
    refresh();
    window.speechSynthesis.addEventListener("voiceschanged", refresh);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", refresh);
  }, []);

  const saveBackup = async () => {
    try {
      setMessage(await exportData(data));
    } catch (error) {
      setMessage(
        `The backup could not be saved, so nothing was written. ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  };

  const openFolder = async (kind: "data" | "journal" | "backup") => {
    if (!isDesktop()) {
      setMessage("Opening folders works in the installed desktop application.");
      return;
    }
    try {
      await openAppFolder(kind);
    } catch (error) {
      setMessage(
        `That folder could not be opened. ${error instanceof Error ? error.message : String(error)}`
      );
    }
  };

  const importBackup = async (file?: File) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as AppData;
      if (![1, 2].includes(parsed.version) || !parsed.profile || !Array.isArray(parsed.tasks))
        throw new Error("Invalid backup");
      replace(mergeSaved(parsed));
      setMessage("Backup restored successfully.");
    } catch {
      setMessage("This file is not a valid KadamOne backup. No data was changed.");
    }
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Make it yours"
        title="Settings"
        description="Your profile, schedule, appearance, notifications, and local data."
      />
      {message && <div className="alert alert-info">{message}</div>}
      <div className="settings-grid">
        <Card>
          <SettingsTitle
            icon={UserRound}
            title="Student profile"
            description="Used for your plans and reports."
          />
          <div className="form-stack">
            <label>
              Name
              <input
                value={data.profile.name}
                onChange={(event) =>
                  update((draft) => {
                    draft.profile.name = event.target.value;
                    return draft;
                  })
                }
              />
            </label>
            <label>
              College or university
              <input
                value={data.profile.college}
                onChange={(event) =>
                  update((draft) => {
                    draft.profile.college = event.target.value;
                    return draft;
                  })
                }
              />
            </label>
            <div className="form-grid">
              <label>
                Semester
                <select
                  value={data.profile.semester}
                  onChange={(event) =>
                    update((draft) => {
                      draft.profile.semester = Number(event.target.value);
                      return draft;
                    })
                  }
                >
                  {Array.from({ length: 8 }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      Semester {index + 1}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Daily capacity
                <select
                  value={data.profile.studyMinutes}
                  onChange={(event) =>
                    update((draft) => {
                      draft.profile.studyMinutes = Number(event.target.value);
                      return draft;
                    })
                  }
                >
                  {[60, 90, 120, 150, 180, 240].map((minutes) => (
                    <option key={minutes} value={minutes}>
                      {minutes} minutes
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </Card>
        <Card>
          <SettingsTitle
            icon={Moon}
            title="Appearance"
            description="Choose a comfortable reading mode."
          />
          <div className="segmented">
            {(["light", "dark", "system"] as const).map((theme) => (
              <button
                key={theme}
                className={data.theme === theme ? "active" : ""}
                onClick={() =>
                  update((draft) => {
                    draft.theme = theme;
                    return draft;
                  })
                }
              >
                {theme[0]?.toUpperCase()}
                {theme.slice(1)}
              </button>
            ))}
          </div>
          <SettingsTitle
            icon={Bell}
            title="Notifications"
            description="Quiet reminders without guilt."
          />
          <label className="switch-row">
            <span>
              <strong>Study and deadline reminders</strong>
              <small>Uses your configured quiet hours.</small>
            </span>
            <input
              type="checkbox"
              checked={data.notifications}
              onChange={(event) =>
                update((draft) => {
                  draft.notifications = event.target.checked;
                  return draft;
                })
              }
            />
          </label>
        </Card>
        <Card>
          <SettingsTitle
            icon={Volume2}
            title="Companion and local voice"
            description="Every spoken update also stays visible as text."
          />
          <label className="switch-row">
            <span>
              <strong>Show study companion</strong>
              <small>Uses only your real tasks and deadlines.</small>
            </span>
            <input
              type="checkbox"
              checked={data.companion.enabled}
              onChange={(event) =>
                update((draft) => {
                  draft.companion.enabled = event.target.checked;
                  return draft;
                })
              }
            />
          </label>
          <div className="form-grid">
            <label>
              Voice behaviour
              <select
                value={data.companion.voiceMode}
                onChange={(event) =>
                  update((draft) => {
                    draft.companion.voiceMode = event.target
                      .value as typeof draft.companion.voiceMode;
                    return draft;
                  })
                }
              >
                <option value="text_only">Text only</option>
                <option value="brief">Brief summaries</option>
                <option value="reminders">Reminders only</option>
                <option value="full">Full coaching</option>
              </select>
            </label>
            <label>
              Speech rate
              <input
                type="range"
                min={0.7}
                max={1.4}
                step={0.1}
                value={data.companion.rate}
                onChange={(event) =>
                  update((draft) => {
                    draft.companion.rate = Number(event.target.value);
                    return draft;
                  })
                }
              />
            </label>
            <label>
              Volume
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={data.companion.volume}
                onChange={(event) =>
                  update((draft) => {
                    draft.companion.volume = Number(event.target.value);
                    return draft;
                  })
                }
              />
            </label>
            <label>
              Installed voice
              <select
                value={data.companion.voiceName ?? ""}
                onChange={(event) =>
                  update((draft) => {
                    draft.companion.voiceName = event.target.value || undefined;
                    return draft;
                  })
                }
              >
                <option value="">Windows default</option>
                {voices.map((voice) => (
                  <option key={`${voice.name}-${voice.lang}`} value={voice.name}>
                    {voice.name} ({voice.lang})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quiet from
              <input
                type="time"
                value={data.companion.quietStart}
                onChange={(event) =>
                  update((draft) => {
                    draft.companion.quietStart = event.target.value;
                    return draft;
                  })
                }
              />
            </label>
            <label>
              Quiet until
              <input
                type="time"
                value={data.companion.quietEnd}
                onChange={(event) =>
                  update((draft) => {
                    draft.companion.quietEnd = event.target.value;
                    return draft;
                  })
                }
              />
            </label>
          </div>
          <label className="switch-row">
            <span>
              <strong>Reduce motion</strong>
              <small>Turns off animation across the whole app, not only the avatar.</small>
            </span>
            <input
              type="checkbox"
              checked={data.companion.reducedMotion}
              onChange={(event) =>
                update((draft) => {
                  draft.companion.reducedMotion = event.target.checked;
                  return draft;
                })
              }
            />
          </label>
        </Card>
        <Card className="data-card">
          <SettingsTitle
            icon={Database}
            title="Local data and backup"
            description="Your essential data works without internet."
          />
          <div className="data-location">
            <Shield />
            <span>
              <strong>Private local storage</strong>
              <small>
                Desktop data: %LOCALAPPDATA%\KadamOne
                <br />
                Journals: Documents\KadamOne\Journal
              </small>
            </span>
          </div>
          <div className="button-row">
            <button className="button primary" onClick={() => void saveBackup()}>
              <Download size={17} /> Export full backup
            </button>
            <button className="button secondary" onClick={() => input.current?.click()}>
              Restore backup
            </button>
            <button className="button ghost" onClick={() => void openFolder("data")}>
              <FolderOpen size={17} /> Open my data folder
            </button>
            <button className="button ghost" onClick={() => void openFolder("journal")}>
              <FolderOpen size={17} /> Open journal folder
            </button>
            <input
              ref={input}
              hidden
              type="file"
              accept=".json"
              onChange={(event) => void importBackup(event.target.files?.[0])}
            />
          </div>
          <p className="muted">
            Restore validates the file before replacing current data. Keep exported backups
            somewhere safe.
          </p>
        </Card>
        <ProCard />
        <Card>
          <SettingsTitle
            icon={Shield}
            title="AI assistance"
            description="Optional and disabled by default."
          />
          <div className="ai-disabled">
            <span>AI provider</span>
            <strong>{data.aiProvider.replaceAll("_", " ")}</strong>
          </div>
          <p>
            Planning, progress, readiness, journals, and backups continue to work without an AI
            service or paid subscription.
          </p>
          <button
            className="button ghost"
            onClick={() => {
              if (
                !confirm(
                  "Erase this profile and all study data on this device? Journals and backups are kept. This cannot be undone."
                )
              )
                return;
              void resetLocalData()
                .then(() => {
                  replace(structuredClone(defaultData));
                  setMessage("Local data erased. Onboarding will start again.");
                })
                .catch((error: unknown) => {
                  setMessage(
                    `Local data could not be fully erased, so nothing was changed. ${
                      error instanceof Error ? error.message : String(error)
                    }`
                  );
                });
            }}
          >
            Erase local data
          </button>
        </Card>
      </div>
    </div>
  );
}

function SettingsTitle({
  icon: Icon,
  title,
  description
}: {
  icon: typeof UserRound;
  title: string;
  description: string;
}) {
  return (
    <div className="settings-title">
      <span className="soft-icon">
        <Icon />
      </span>
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}

/**
 * KadamOne Pro: current state, code redemption and the purchase route.
 *
 * Codes are checked on this device so a seller can demonstrate Pro without
 * internet. That also means a determined person can extract them — see the note in
 * `src/domain/licence.ts`. The card says so rather than implying the check is
 * secure.
 */
function ProCard() {
  const { data, update } = useApp();
  const licence = data.licence;
  const [code, setCode] = useState("");
  const [payment, setPayment] = useState<PaymentRequest | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "good" | "bad"; text: string } | null>(null);

  const price = priceAfterDiscount(licence);

  const submit = () => {
    const outcome = redeemCode(code, licence);
    if (outcome.kind === "pro_unlocked" || outcome.kind === "discount_applied") {
      const next = outcome.licence;
      update((draft) => {
        draft.licence = next;
        return draft;
      });
      setCode("");
      setFeedback({ tone: "good", text: outcome.message });
      return;
    }
    setFeedback({ tone: "bad", text: outcome.message });
  };

  return (
    <Card>
      <SettingsTitle
        icon={Sparkles}
        title="KadamOne Pro"
        description="Optional. Unlocks the AI tutoring features."
      />

      {licence.pro ? (
        <div className="pro-active">
          <Badge tone="success">Pro is active</Badge>
          <p>
            Unlocked{" "}
            {licence.source === "master_code"
              ? "with a demonstration code"
              : licence.source === "purchase"
                ? "by purchase"
                : "on this device"}
            {licence.activatedAt ? ` on ${new Date(licence.activatedAt).toLocaleDateString()}` : ""}
            . Every free feature stays free either way.
          </p>
        </div>
      ) : (
        <>
          <div className="pro-price">
            <strong>{formatPaise(price)}</strong>
            <span className="pro-period">{PRO_BILLING_PERIOD}</span>
            {licence.discountPercent > 0 && (
              <span className="pro-was">
                <s>{formatPaise(PRO_PRICE_PAISE)}</s> {licence.discountPercent}% off applied
              </span>
            )}
          </div>
          <p>
            The planner, calendar, attendance, marks, projects, exam mode, journal, calculator and
            readiness ladder are free forever and are not affected by this.
          </p>

          {payment ? (
            <div className="pay-panel">
              <p className="pay-step">
                <strong>1.</strong> Pay {formatPaise(price)} to <code>{UPI_VPA}</code>
              </p>
              <div className="button-row">
                <a className="button primary" href={payment.link}>
                  <Smartphone size={16} /> Open my UPI app
                </a>
                <button
                  className="button ghost"
                  onClick={() => {
                    void navigator.clipboard?.writeText(UPI_VPA);
                    setFeedback({ tone: "good", text: "UPI address copied." });
                  }}
                >
                  Copy UPI address
                </button>
              </div>
              <p className="pay-step">
                <strong>2.</strong> Send this reference to whoever sold you KadamOne:
              </p>
              <p className="pay-reference">{payment.reference}</p>
              <p className="pay-step">
                <strong>3.</strong> They check the payment and send back an unlock code, which you
                enter below.
              </p>
              <p className="gentle-note">
                Payment happens inside your own UPI app. KadamOne never sees your UPI PIN, card or
                bank details. Because there is no payment gateway connected yet, the app cannot
                confirm a payment by itself — which is why a person checks it and issues the code.
              </p>
            </div>
          ) : (
            <div className="button-row">
              <button
                className="button primary"
                onClick={() => setPayment(buildPaymentRequest(price))}
              >
                <Smartphone size={16} /> Subscribe with UPI
              </button>
            </div>
          )}
        </>
      )}

      <label>
        Have a code?
        <input
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setFeedback(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              submit();
            }
          }}
          placeholder="Discount or unlock code"
          autoComplete="off"
          spellCheck={false}
        />
      </label>
      <div className="button-row">
        <button className="button primary" disabled={!code.trim()} onClick={submit}>
          Apply code
        </button>
      </div>

      {feedback && (
        <div className={feedback.tone === "good" ? "alert alert-success" : "alert alert-warning"}>
          {feedback.text}
        </div>
      )}

      <p className="gentle-note">
        Codes are checked on this device so demonstrations work offline. That means a code can be
        recovered from an installed copy — treat seller codes as shareable, not secret.
      </p>
    </Card>
  );
}
