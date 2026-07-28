import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { FocusSession } from "./components/FocusSession";
import { Layout } from "./components/Layout";
import { Onboarding } from "./components/Onboarding";
import type { StudyTask } from "./domain/types";
import { CalendarPage } from "./pages/CalendarPage";
import { AcademicPage } from "./pages/AcademicPage";
import { CalculatorPage } from "./pages/CalculatorPage";
import { HomePage } from "./pages/HomePage";
import { JournalPage } from "./pages/JournalPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ReadinessPage } from "./pages/ReadinessPage";
import { RoadmapPage } from "./pages/RoadmapPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SubjectsPage } from "./pages/SubjectsPage";
import { TodayPage } from "./pages/TodayPage";
import { TutorPage } from "./pages/TutorPage";
import { AppProvider, useApp } from "./store/AppContext";

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

function AppContent() {
  const { data } = useApp();
  const [focusTask, setFocusTask] = useState<StudyTask | null | undefined>(undefined);
  if (!data.onboarded) return <Onboarding />;
  return (
    <>
      <Layout onStartFocus={() => setFocusTask(null)}>
        <Routes>
          <Route path="/" element={<HomePage onFocus={setFocusTask} />} />
          <Route path="/today" element={<TodayPage onFocus={setFocusTask} />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/subjects" element={<SubjectsPage />} />
          <Route path="/academic" element={<AcademicPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/readiness" element={<ReadinessPage />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/tutor" element={<TutorPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
      {focusTask !== undefined && (
        <FocusSession task={focusTask} onClose={() => setFocusTask(undefined)} />
      )}
    </>
  );
}
