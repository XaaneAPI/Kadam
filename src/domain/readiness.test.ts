import { describe, expect, it } from "vitest";
import { calculateReadiness } from "./readiness";

describe("readiness gates", () => {
  it("shows blockers and next evidence actions", () => {
    const result = calculateReadiness([
      { id: "1", area: "Programming", label: "Programs", met: true },
      { id: "2", area: "Projects", label: "Projects", met: false },
      { id: "3", area: "Communication", label: "Explain", met: false }
    ]);
    expect(result.blockers).toHaveLength(2);
    expect(result.nextActions[0]?.area).toBe("Projects");
    expect(result.level).toBe("Guided learner");
  });
});
