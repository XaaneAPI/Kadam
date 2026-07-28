import { Download, Eye, FolderOpen, PencilLine, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Badge, Card, PageHeader } from "../components/UI";
import { desktopInvoke, isDesktop } from "../lib/desktop";
import { openAppFolder } from "../lib/storage";
import { useApp } from "../store/AppContext";

function initialJournal(name: string, taskTitles: string[]) {
  return `# ${format(new Date(), "EEEE, d MMMM yyyy")}

## Today's plan
${taskTitles.map((title) => `- [ ] ${title}`).join("\n") || "- No tasks planned"}

## What I completed

- 

## Difficult concepts

- 

## Reflection

What felt easier today? What needs another practice session?

## Tomorrow's priorities

- 

---
Journal for ${name || "student"} · KadamOne
`;
}

export function JournalPage() {
  const { data } = useApp();
  const key = `journal-${format(new Date(), "yyyy-MM-dd")}`;
  const [text, setText] = useState(
    () =>
      localStorage.getItem(key) ??
      initialJournal(
        data.profile.name,
        data.tasks
          .filter((task) => task.status !== "completed")
          .slice(0, 4)
          .map((task) => task.title)
      )
  );
  const [preview, setPreview] = useState(false);
  const [saved, setSaved] = useState(true);
  const [notice, setNotice] = useState("");

  const openJournalFolder = async () => {
    if (!isDesktop()) {
      setNotice("Your journal folder opens in the installed desktop application.");
      return;
    }
    try {
      await openAppFolder("journal");
    } catch (error) {
      setNotice(
        `The journal folder could not be opened. ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      localStorage.setItem(key, text);
      void desktopInvoke("write_daily_journal", {
        date: format(new Date(), "yyyy-MM-dd"),
        markdown: text
      });
      setSaved(true);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [key, text]);

  const html = useMemo(() => markdownPreview(text), [text]);
  const download = () => {
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${format(new Date(), "yyyy-MM-dd")}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Think, remember, improve"
        title="Journal"
        description="A private daily record of what you planned, learned, and found difficult."
        actions={
          <Badge tone={saved ? "success" : "warning"}>
            {saved ? (
              <>
                <Save size={14} /> Saved locally
              </>
            ) : (
              "Saving…"
            )}
          </Badge>
        }
      />
      <div className="journal-toolbar">
        <div className="tabs">
          <button className={!preview ? "active" : ""} onClick={() => setPreview(false)}>
            <PencilLine size={16} /> Edit
          </button>
          <button className={preview ? "active" : ""} onClick={() => setPreview(true)}>
            <Eye size={16} /> Preview
          </button>
        </div>
        <div>
          <button
            className="button ghost"
            onClick={() => void openJournalFolder()}
            title="Journals are stored in your Documents folder"
          >
            <FolderOpen size={17} /> Journal folder
          </button>
          <button className="button secondary" onClick={download}>
            <Download size={17} /> Export today
          </button>
        </div>
      </div>
      {notice && <div className="alert alert-info">{notice}</div>}
      <Card className="journal-card">
        {preview ? (
          <article className="markdown-preview" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <textarea
            className="journal-editor"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setSaved(false);
            }}
            aria-label="Daily Markdown journal"
            spellCheck
          />
        )}
      </Card>
      <p className="privacy-footer">
        Journal text is kept on this computer and is never sent anywhere by default.
      </p>
    </div>
  );
}

function markdownPreview(markdown: string) {
  const escaped = markdown.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return escaped
    .split("\n")
    .map((line) => {
      if (line.startsWith("# ")) return `<h1>${line.slice(2)}</h1>`;
      if (line.startsWith("## ")) return `<h2>${line.slice(3)}</h2>`;
      if (line.startsWith("- [ ] ")) return `<p class="md-task">○ ${line.slice(6)}</p>`;
      if (line.startsWith("- [x] ")) return `<p class="md-task">✓ ${line.slice(6)}</p>`;
      if (line.startsWith("- ")) return `<p>• ${line.slice(2)}</p>`;
      if (line === "---") return "<hr />";
      return line ? `<p>${line}</p>` : "<br />";
    })
    .join("");
}
