import { defaultData } from "../domain/defaults";
import type { AppData } from "../domain/types";
import { desktopInvoke, isDesktop } from "./desktop";

const STORAGE_KEY = "kadamone-v1";
/**
 * The key used before the product was renamed to KadamOne.
 *
 * This must never equal STORAGE_KEY. It briefly did — a global rename rewrote the old
 * product name inside this string too — and because `saveData` clears the legacy key
 * straight after writing, every save deleted itself. Nothing a student did survived a
 * reload. `assertDistinctKeys` below exists so that can never happen silently again.
 */
const LEGACY_STORAGE_KEY = "cse-student-companion-v1";

/**
 * Compile-time guard. If a future rename ever makes these two literals equal, this
 * line stops compiling — which is stronger than catching it at runtime, because the
 * symptom (silent, total data loss) is invisible until a student reloads.
 */
type DistinctKeys<A extends string, B extends string> = A extends B ? never : true;
export const storageKeysAreDistinct: DistinctKeys<typeof STORAGE_KEY, typeof LEGACY_STORAGE_KEY> =
  true;

/** Exposed so the storage keys can be asserted in tests. */
export const storageKeys = { current: STORAGE_KEY, legacy: LEGACY_STORAGE_KEY } as const;

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return structuredClone(defaultData);
    return mergeSaved(JSON.parse(raw) as Partial<AppData>);
  } catch {
    return structuredClone(defaultData);
  }
}

/**
 * Fills in anything a saved file is missing. The profile is merged field by field so a
 * student upgrading from an older version does not end up with undefined settings.
 */
export function mergeSaved(saved: Partial<AppData>): AppData {
  const base = structuredClone(defaultData);
  return {
    ...base,
    ...saved,
    version: 2,
    profile: { ...base.profile, ...(saved.profile ?? {}) },
    companion: { ...base.companion, ...(saved.companion ?? {}) },
    aiEntitlement: { ...base.aiEntitlement, ...(saved.aiEntitlement ?? {}) },
    licence: { ...base.licence, ...(saved.licence ?? {}) }
  };
}

export function saveData(data: AppData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  // The first save after an upgrade completes the move off the old key.
  localStorage.removeItem(LEGACY_STORAGE_KEY);
}

/**
 * Saves a full backup. The desktop webview cannot perform a browser download, so the
 * desktop build writes the file through Rust and reports where it landed. Returns a
 * message to show the student, and throws when the backup could not be written.
 */
export async function exportData(data: AppData): Promise<string> {
  const json = JSON.stringify(data, null, 2);
  if (isDesktop()) {
    const path = await desktopInvoke<string>("export_backup_file", { json });
    return `Backup saved to ${path}`;
  }
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `kadamone-backup-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
  return "Backup downloaded to your Downloads folder.";
}

/** Opens one of the application's own folders. Only available in the desktop build. */
export async function openAppFolder(kind: "data" | "journal" | "backup" | "export") {
  return desktopInvoke<string>("open_app_folder", { kind });
}

/**
 * Removes every trace of the current student from this device.
 *
 * Clearing browser storage alone is not enough: the desktop and Android builds
 * hydrate from SQLite at startup, so a profile would reappear on the next launch.
 * Journals and backups on disk are left alone — those are the student's own
 * writing, and a reset button should not delete their work.
 */
export async function resetLocalData(): Promise<void> {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(LEGACY_STORAGE_KEY);
  // Journal drafts are stored per day under their own keys.
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith("journal-") || key.startsWith("kadamone-")) {
      localStorage.removeItem(key);
    }
  }
  if (isDesktop()) {
    await desktopInvoke("reset_local_data");
  }
}
