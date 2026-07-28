import { Menu, Moon, Sun } from "lucide-react";
import { useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { useApp } from "../store/AppContext";
import { GlobalSearch } from "./GlobalSearch";
import { Companion } from "./Companion";
import { navigation, Timer } from "./Icons";
import { UpdateNotice } from "./UpdateNotice";
import { WhyThisMatters } from "./WhyThisMatters";

export function Layout({
  children,
  onStartFocus
}: {
  children: ReactNode;
  onStartFocus: () => void;
}) {
  const { data, update } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleTheme = () =>
    update((draft) => {
      draft.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      return draft;
    });

  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`} aria-label="Main navigation">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            K
          </span>
          <span className="brand-copy">
            <strong>KadamOne</strong>
            <small>One clear step, every day</small>
          </span>
        </div>
        <nav>
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? label : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        {!collapsed && <WhyThisMatters compact />}
        <button className="focus-cta" onClick={onStartFocus}>
          <Timer size={19} aria-hidden="true" />
          <span>Start focus session</span>
        </button>
        <button
          className="collapse-button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Menu size={19} />
          <span>{collapsed ? "Expand" : "Collapse"}</span>
        </button>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setMobileOpen((value) => !value)}
            aria-label="Open navigation"
          >
            <Menu />
          </button>
          <GlobalSearch />
          <div className="topbar-actions">
            <span className="offline-pill">● Offline & private</span>
            <button className="icon-button" onClick={toggleTheme} aria-label="Toggle color theme">
              {data.theme === "dark" ? <Sun /> : <Moon />}
            </button>
            <div className="avatar" aria-label={`Profile for ${data.profile.name || "student"}`}>
              {(data.profile.name || "S").slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>
        <main id="main">
          <UpdateNotice />
          {children}
        </main>
        <Companion />
      </div>
    </div>
  );
}
