import { describe, expect, it } from "vitest";
import { DATA } from "../../constants";
import { groupSkills } from "../arsenal";

describe("groupSkills", () => {
  const groups = groupSkills(DATA.skills);

  it("returns the 5 categories in fixed order", () => {
    expect(groups.map((g) => g.id)).toEqual(["frontend", "backend", "infra", "quality", "tools"]);
  });

  it("has no AI category and total equals unique input items", () => {
    expect(groups.map((g) => g.id as string)).not.toContain("ai");
    const unique = new Set(Object.values(DATA.skills).flat());
    expect(groups.flatMap((g) => g.items)).toHaveLength(unique.size);
  });

  it("maps groups, preserves order, dedupes, omits empties", () => {
    const r = groupSkills({
      "Security & Auth": ["OAuth"],
      Frontend: ["React", "Vue"],
      "UI & Styling": ["Vue", "Tailwind"],
      Backend: [],
    });
    expect(r).toEqual([
      { id: "frontend", items: ["React", "Vue", "Tailwind"] },
      { id: "infra", items: ["OAuth"] },
    ]);
  });

  it("puts unknown group keys in tools", () => {
    const r = groupSkills({ Weird: ["Foo"], Tools: ["Git"] });
    expect(r).toEqual([{ id: "tools", items: ["Foo", "Git"] }]);
  });
});
