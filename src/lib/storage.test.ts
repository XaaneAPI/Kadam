import { beforeEach, describe, expect, it } from "vitest";
import { loadData, mergeSaved, saveData, storageKeys, storageKeysAreDistinct } from "./storage";
import { defaultData } from "../domain/defaults";
import { FREE_LICENCE } from "../domain/licence";

beforeEach(() => {
  localStorage.clear();
});

describe("storage keys", () => {
  it("keeps the current and legacy keys distinct", () => {
    // They were once identical, and because saving clears the legacy key immediately
    // after writing, every save erased itself and nothing persisted.
    expect(storageKeys.current).not.toBe(storageKeys.legacy);
    // The type-level guard in storage.ts fails the build if they ever match again.
    expect(storageKeysAreDistinct).toBe(true);
  });
});

describe("saving", () => {
  it("actually persists, and a reload reads it back", () => {
    const data = { ...structuredClone(defaultData), onboarded: true };
    saveData(data);

    expect(localStorage.getItem(storageKeys.current)).not.toBeNull();
    expect(loadData().onboarded).toBe(true);
  });

  it("keeps an unlocked licence across a reload", () => {
    const data = structuredClone(defaultData);
    data.licence = { ...FREE_LICENCE, pro: true, source: "master_code", redeemedCode: "ADY100" };
    saveData(data);

    const reloaded = loadData();
    expect(reloaded.licence.pro).toBe(true);
    expect(reloaded.licence.source).toBe("master_code");
  });

  it("survives repeated saves rather than clearing itself", () => {
    for (let i = 0; i < 5; i += 1) {
      saveData({ ...structuredClone(defaultData), onboarded: true });
      expect(localStorage.getItem(storageKeys.current)).not.toBeNull();
    }
  });

  it("removes the pre-rename key once its data has been carried over", () => {
    localStorage.setItem(storageKeys.legacy, JSON.stringify({ version: 2, onboarded: true }));
    saveData(loadData());
    expect(localStorage.getItem(storageKeys.legacy)).toBeNull();
    expect(localStorage.getItem(storageKeys.current)).not.toBeNull();
  });
});

describe("loading", () => {
  it("reads data left under the pre-rename key", () => {
    localStorage.setItem(
      storageKeys.legacy,
      JSON.stringify({ version: 2, onboarded: true, profile: { name: "Asha" } })
    );
    const loaded = loadData();
    expect(loaded.onboarded).toBe(true);
    expect(loaded.profile.name).toBe("Asha");
  });

  it("falls back to defaults when nothing is stored", () => {
    expect(loadData().onboarded).toBe(false);
  });

  it("falls back to defaults rather than throwing on corrupt data", () => {
    localStorage.setItem(storageKeys.current, "{not json");
    expect(loadData().onboarded).toBe(false);
  });

  it("fills in a licence missing from older saved data", () => {
    const merged = mergeSaved({ version: 2, onboarded: true } as never);
    expect(merged.licence).toEqual(FREE_LICENCE);
  });
});
