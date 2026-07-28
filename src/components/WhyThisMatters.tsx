import { Bot, ListChecks, Rocket, TrendingUp } from "lucide-react";

const REASONS = [
  {
    icon: ListChecks,
    title: "Manage your own work",
    body: "A degree teaches theory. Employers also look for people who can plan their own week and finish what they started."
  },
  {
    icon: Bot,
    title: "Get comfortable with tools and AI",
    body: "Software and AI assistants are now part of ordinary engineering work. Using them early makes them normal, not intimidating."
  },
  {
    icon: Rocket,
    title: "Build something you can show",
    body: "Interviews ask about finished projects and real practice. This app keeps a record of both as you go."
  }
];

/**
 * The "why bother" panel. It gives a beginner an honest reason to keep using the app
 * without promising a job, which the product rules forbid.
 */
export function WhyThisMatters({ compact = false }: { compact?: boolean }) {
  return (
    <section className={`why-panel ${compact ? "why-compact" : ""}`} aria-labelledby="why-heading">
      <p className="why-eyebrow">
        <TrendingUp size={15} aria-hidden="true" /> Why this matters
      </p>
      <h2 id="why-heading">Small habits now decide the options you get later.</h2>
      {!compact && (
        <ul>
          {REASONS.map(({ icon: Icon, title, body }) => (
            <li key={title}>
              <span className="why-icon" aria-hidden="true">
                <Icon size={17} />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{body}</small>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="why-footer">
        {compact
          ? "One honest study block today is worth more than a perfect plan you never start."
          : "Nobody can promise you a particular job. What you can control is steady practice, finished projects, and the habit of managing your own learning — and that is exactly what this app helps you build."}
      </p>
    </section>
  );
}
