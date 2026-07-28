import { describe, expect, it } from "vitest";
import { checkForUpdate, compareVersions } from "./updates";

const manifest = (body: unknown, ok = true, status = 200) =>
  (async () =>
    ({
      ok,
      status,
      json: async () => body
    }) as unknown as Response) as unknown as typeof fetch;

describe("version comparison", () => {
  it("orders released versions", () => {
    expect(compareVersions("1.3.0", "1.2.0")).toBeGreaterThan(0);
    expect(compareVersions("1.2.0", "1.3.0")).toBeLessThan(0);
    expect(compareVersions("1.2.0", "1.2.0")).toBe(0);
  });

  it("compares each part numerically, not as text", () => {
    // "10" sorts before "9" as a string; it must not here.
    expect(compareVersions("1.10.0", "1.9.0")).toBeGreaterThan(0);
    expect(compareVersions("2.0.0", "1.99.99")).toBeGreaterThan(0);
  });

  it("tolerates a leading v and missing parts", () => {
    expect(compareVersions("v1.3", "1.2.9")).toBeGreaterThan(0);
    expect(compareVersions("1", "1.0.0")).toBe(0);
  });

  it("treats a pre-release as older than its final version", () => {
    expect(compareVersions("1.3.0-beta.1", "1.3.0")).toBeLessThan(0);
    expect(compareVersions("1.3.0", "1.3.0-beta.1")).toBeGreaterThan(0);
  });
});

describe("update check", () => {
  it("reports an available update", async () => {
    const status = await checkForUpdate(
      "1.2.0",
      "https://example.test/version.json",
      manifest({ version: "1.3.0", url: "https://example.test/KadamOne.zip", notes: "Exam mode" })
    );
    expect(status.state).toBe("available");
    expect(status.latest).toBe("1.3.0");
    expect(status.notes).toBe("Exam mode");
  });

  it("reports being up to date", async () => {
    const status = await checkForUpdate(
      "1.3.0",
      "https://example.test/version.json",
      manifest({ version: "1.3.0", url: "https://example.test/KadamOne.zip" })
    );
    expect(status.state).toBe("current");
  });

  it("never throws when the network fails", async () => {
    const failing = (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    const status = await checkForUpdate("1.2.0", "https://example.test/version.json", failing);
    expect(status.state).toBe("unknown");
    expect(status.error).toBe("offline");
  });

  it("treats a bad response as unknown rather than an update", async () => {
    const status = await checkForUpdate(
      "1.2.0",
      "https://example.test/version.json",
      manifest({}, false, 500)
    );
    expect(status.state).toBe("unknown");
  });

  it("rejects a malformed manifest", async () => {
    const status = await checkForUpdate(
      "1.2.0",
      "https://example.test/version.json",
      manifest({ nope: true })
    );
    expect(status.state).toBe("unknown");
  });

  it("refuses to point a student at a non-https download", async () => {
    const status = await checkForUpdate(
      "1.2.0",
      "https://example.test/version.json",
      manifest({ version: "9.9.9", url: "http://insecure.test/KadamOne.zip" })
    );
    expect(status.state).toBe("unknown");
    expect(status.error).toMatch(/https/i);
  });
});
