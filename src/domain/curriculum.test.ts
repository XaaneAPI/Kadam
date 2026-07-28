import { describe, expect, it } from "vitest";
import { prerequisiteCycles, validateCurriculumPack } from "./curriculum";

const validPack = {
  schemaVersion: 1,
  metadata: {
    id: "generic-test",
    title: "Generic test",
    programme: "Computing",
    regulation: "Generic",
    version: "1.0.0",
    sourceUrl: "local://test",
    sourceDate: "2026-07-28",
    status: "generic_roadmap",
    checksum: "12345678",
    lastReviewedDate: "2026-07-28"
  },
  semesters: [
    {
      number: 1,
      subjects: [
        {
          id: "programming",
          name: "Programming",
          code: "GEN101",
          units: [
            {
              id: "u1",
              title: "Basics",
              topics: [
                {
                  id: "variables",
                  title: "Variables",
                  estimatedMinutes: 30,
                  prerequisites: [],
                  resources: []
                },
                {
                  id: "loops",
                  title: "Loops",
                  estimatedMinutes: 45,
                  prerequisites: ["variables"],
                  resources: []
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

describe("curriculum packs", () => {
  it("requires source status and versioned metadata", () => {
    expect(validateCurriculumPack(validPack).success).toBe(true);
    expect(
      validateCurriculumPack({
        ...validPack,
        metadata: { ...validPack.metadata, status: "official" }
      }).success
    ).toBe(false);
  });

  it("detects prerequisite cycles", () => {
    const parsed = validateCurriculumPack(validPack);
    if (!parsed.success) throw new Error("fixture invalid");
    expect(prerequisiteCycles(parsed.data)).toEqual([]);
    parsed.data.semesters[0]!.subjects[0]!.units[0]!.topics[0]!.prerequisites = ["loops"];
    expect(prerequisiteCycles(parsed.data)).toHaveLength(1);
  });
});
