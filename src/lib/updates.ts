/**
 * Update checking.
 *
 * The site publishes a small manifest; the app fetches it on launch and tells the
 * student when a newer version exists. Downloading and installing stays a deliberate
 * click, because KadamOne is not code-signed yet and a silent background install of
 * an unsigned binary is not something to do to somebody's machine.
 */

export interface UpdateManifest {
  /** Latest published version, e.g. "1.3.0". */
  version: string;
  /** Where a human goes to get it. */
  url: string;
  /** Optional human-readable summary shown in the prompt. */
  notes?: string;
  /** Published SHA-256 of the Windows installer, for the student to verify. */
  sha256?: string;
  /** Set when older versions must not keep running (e.g. a data-corrupting bug). */
  mandatory?: boolean;
}

export interface UpdateStatus {
  state: "current" | "available" | "unknown";
  installed: string;
  latest?: string;
  url?: string;
  notes?: string;
  mandatory?: boolean;
  /** Present when the check could not complete. Never blocks the app. */
  error?: string;
}

/** Default location of the manifest. Overridable for self-hosting. */
export const UPDATE_MANIFEST_URL = "https://kadamone.in/version.json";

/**
 * Compares dotted numeric versions. Returns >0 when `a` is newer than `b`.
 * Non-numeric suffixes (like "1.3.0-beta.1") sort before the plain release, so a
 * beta never looks newer than the final build of the same number.
 */
export function compareVersions(a: string, b: string): number {
  const parse = (value: string) => {
    const [core = "", pre] = value.trim().replace(/^v/i, "").split("-");
    const parts = core.split(".").map((part) => Number.parseInt(part, 10) || 0);
    while (parts.length < 3) parts.push(0);
    return { parts, pre: pre ?? "" };
  };

  const left = parse(a);
  const right = parse(b);
  for (let index = 0; index < 3; index += 1) {
    const difference = (left.parts[index] ?? 0) - (right.parts[index] ?? 0);
    if (difference !== 0) return difference > 0 ? 1 : -1;
  }
  if (left.pre === right.pre) return 0;
  // A pre-release is older than the release it leads to.
  if (!left.pre) return 1;
  if (!right.pre) return -1;
  return left.pre > right.pre ? 1 : -1;
}

function isManifest(value: unknown): value is UpdateManifest {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.version === "string" && typeof candidate.url === "string";
}

/**
 * Fetches the manifest and works out whether an update exists.
 *
 * Any failure — offline, DNS, a 500, malformed JSON — resolves to `unknown` rather
 * than throwing. An update check must never stop a student opening their planner.
 */
export async function checkForUpdate(
  installedVersion: string,
  manifestUrl: string = UPDATE_MANIFEST_URL,
  fetchImpl: typeof fetch = fetch
): Promise<UpdateStatus> {
  try {
    const response = await fetchImpl(`${manifestUrl}?v=${encodeURIComponent(installedVersion)}`, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) {
      return { state: "unknown", installed: installedVersion, error: `HTTP ${response.status}` };
    }
    const payload: unknown = await response.json();
    if (!isManifest(payload)) {
      return { state: "unknown", installed: installedVersion, error: "Malformed update manifest" };
    }
    // Only ever send people to https, so a tampered manifest cannot point at a
    // plain-http download.
    if (!payload.url.startsWith("https://")) {
      return { state: "unknown", installed: installedVersion, error: "Update URL is not https" };
    }
    if (compareVersions(payload.version, installedVersion) > 0) {
      return {
        state: "available",
        installed: installedVersion,
        latest: payload.version,
        url: payload.url,
        notes: payload.notes,
        mandatory: payload.mandatory
      };
    }
    return { state: "current", installed: installedVersion, latest: payload.version };
  } catch (error) {
    return {
      state: "unknown",
      installed: installedVersion,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/** Version of the running build, injected by Vite from package.json. */
export const INSTALLED_VERSION: string =
  (import.meta.env?.VITE_APP_VERSION as string | undefined) ?? "0.0.0";
