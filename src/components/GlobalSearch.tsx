import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../store/AppContext";
import { navigation } from "./Icons";

interface SearchResult {
  id: string;
  title: string;
  hint: string;
  path: string;
}

/**
 * Searches the student's own tasks, subjects and projects as well as the app's pages,
 * so a beginner can reach anything by typing its name instead of hunting through menus.
 */
export function GlobalSearch() {
  const { data } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const results = useMemo<SearchResult[]>(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    const matches = (text: string) => text.toLowerCase().includes(term);
    const found: SearchResult[] = [];

    for (const task of data.tasks) {
      if (matches(task.title) || (task.subject && matches(task.subject))) {
        found.push({
          id: `task-${task.id}`,
          title: task.title,
          hint: `Task · ${task.subject ?? task.kind}`,
          path: "/today"
        });
      }
    }
    for (const subject of data.subjects) {
      if (matches(subject.name) || matches(subject.code)) {
        found.push({
          id: `subject-${subject.id}`,
          title: subject.name,
          hint: "Subject",
          path: "/subjects"
        });
      }
    }
    for (const project of data.projects) {
      if (matches(project.title)) {
        found.push({
          id: `project-${project.id}`,
          title: project.title,
          hint: `Project · ${project.category}`,
          path: "/projects"
        });
      }
    }
    for (const item of navigation) {
      if (matches(item.label)) {
        found.push({
          id: `page-${item.path}`,
          title: item.label,
          hint: "Page",
          path: item.path
        });
      }
    }
    return found.slice(0, 8);
  }, [data.projects, data.subjects, data.tasks, query]);

  const choose = (result: SearchResult) => {
    navigate(result.path);
    setQuery("");
    setOpen(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setQuery("");
      setOpen(false);
      event.currentTarget.blur();
      return;
    }
    if (!results.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => (value + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => (value - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const result = results[active] ?? results[0];
      if (result) {
        choose(result);
        event.currentTarget.blur();
      }
    }
  };

  const showResults = open && query.trim().length > 0;

  return (
    <div className="search-box" ref={container}>
      <Search size={18} aria-hidden="true" />
      <input
        ref={input}
        aria-label="Search your tasks, subjects, projects and pages"
        placeholder="Search your learning space"
        value={query}
        role="combobox"
        aria-expanded={showResults}
        aria-controls="search-results"
        aria-autocomplete="list"
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      <kbd>Ctrl K</kbd>
      {showResults && (
        <ul className="search-results" id="search-results" role="listbox">
          {results.length ? (
            results.map((result, index) => (
              <li key={result.id} role="option" aria-selected={index === active}>
                <button
                  className={index === active ? "active" : ""}
                  onMouseEnter={() => setActive(index)}
                  onClick={(event) => {
                    choose(result);
                    event.currentTarget.blur();
                  }}
                >
                  <strong>{result.title}</strong>
                  <small>{result.hint}</small>
                </button>
              </li>
            ))
          ) : (
            <li className="search-empty">
              Nothing matches “{query.trim()}”. Try a task, subject or page name.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
