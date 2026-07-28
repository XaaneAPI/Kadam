import {
  BookOpen,
  CalendarDays,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Gauge,
  Home,
  LibraryBig,
  Map,
  NotebookPen,
  Settings,
  Sparkles,
  Timer,
  type LucideIcon
} from "lucide-react";

export const navigation: { label: string; path: string; icon: LucideIcon }[] = [
  { label: "Home", path: "/", icon: Home },
  { label: "Today", path: "/today", icon: CheckCircle2 },
  { label: "Roadmap", path: "/roadmap", icon: Map },
  { label: "Subjects", path: "/subjects", icon: BookOpen },
  { label: "Academic", path: "/academic", icon: LibraryBig },
  { label: "Projects", path: "/projects", icon: ClipboardList },
  { label: "Calendar", path: "/calendar", icon: CalendarDays },
  { label: "Journal", path: "/journal", icon: NotebookPen },
  { label: "Readiness", path: "/readiness", icon: Gauge },
  { label: "Calculator", path: "/calculator", icon: Calculator },
  { label: "Tutor", path: "/tutor", icon: Sparkles },
  { label: "Settings", path: "/settings", icon: Settings }
];

export { Timer };
