import { describe, expect, it } from "vitest";
import { cachedExplanation, createIncognitoSession, MockProvider, redactSecrets } from "./tutor";

describe("AI privacy and fallback contracts", () => {
  it("caches normal explanations but never incognito requests", async () => {
    const provider = new MockProvider();
    const normal = {
      topic: "loops",
      learnerLevel: "Developing",
      language: "en" as const,
      incognito: false
    };
    expect((await cachedExplanation(provider, normal)).cached).toBe(false);
    expect((await cachedExplanation(provider, normal)).cached).toBe(true);
    await cachedExplanation(provider, { ...normal, incognito: true });
    await cachedExplanation(provider, { ...normal, incognito: true });
    expect(provider.calls).toBe(3);
  });

  it("keeps incognito state only in a clearable volatile object", () => {
    const session = createIncognitoSession();
    session.add("student", "private question");
    expect(session.snapshot()).toHaveLength(1);
    session.clear();
    expect(session.snapshot()).toEqual([]);
    expect(localStorage.length).toBe(0);
  });

  it("redacts keys, bearer tokens, and email addresses", () => {
    const output = redactSecrets("sk-abcdefghijklmnop Bearer abcdefghijklmnop user@example.com");
    expect(output).not.toContain("abcdefghijklmnop");
    expect(output).not.toContain("user@example.com");
  });
});
