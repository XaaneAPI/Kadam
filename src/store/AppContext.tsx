import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AppData } from "../domain/types";
import { desktopInvoke, isDesktop } from "../lib/desktop";
import { loadData, mergeSaved, saveData } from "../lib/storage";

interface AppContextValue {
  data: AppData;
  update: (recipe: (current: AppData) => AppData) => void;
  replace: (data: AppData) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(loadData);
  const [desktopReady, setDesktopReady] = useState(false);

  useEffect(() => {
    if (!isDesktop()) return;
    void desktopInvoke<string | null>("load_app_state")
      .then((saved) => {
        if (saved) setData(mergeSaved(JSON.parse(saved) as Partial<AppData>));
      })
      .finally(() => setDesktopReady(true));
  }, []);

  useEffect(() => {
    saveData(data);
    if (desktopReady) {
      void desktopInvoke("save_app_state", { request: { json: JSON.stringify(data) } });
    }
    const dark =
      data.theme === "dark" ||
      (data.theme === "system" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";

    // The student's "reduce motion" preference switches off every animation in the
    // app, not only the companion's. The stylesheet keys all motion off this.
    document.documentElement.dataset.motion = data.companion.reducedMotion ? "reduced" : "full";
  }, [data, desktopReady]);

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      update: (recipe) => setData((current) => recipe(structuredClone(current))),
      replace: setData
    }),
    [data]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used within AppProvider");
  return value;
}
