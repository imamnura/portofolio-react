import { describe, expect, it } from "vitest";
import { NAV_SECTIONS, resolveLegacyHash, SECTION_ORDER } from "../sections";

describe("sections", () => {
  it("resolves legacy hashes", () => {
    expect(resolveLegacyHash("#/about")).toBe("operator");
    expect(resolveLegacyHash("#/skills")).toBe("arsenal");
    expect(resolveLegacyHash("#/experience")).toBe("missions");
    expect(resolveLegacyHash("#/projects")).toBe("archives");
    expect(resolveLegacyHash("#/unknown")).toBeNull();
    expect(resolveLegacyHash("")).toBeNull();
  });

  it("keeps order and nav subset", () => {
    expect(SECTION_ORDER).toEqual([
      "hero",
      "operator",
      "arsenal",
      "missions",
      "archives",
      "records",
      "connect",
    ]);
    expect(NAV_SECTIONS).not.toContain("hero");
    expect(NAV_SECTIONS).not.toContain("connect");
    expect(NAV_SECTIONS).toHaveLength(5);
  });
});
