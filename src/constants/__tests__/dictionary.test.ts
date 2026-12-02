import { describe, expect, it } from "vitest";
import { DICT } from "../dictionary";

describe("DICT", () => {
  it("has both supported languages", () => {
    expect(DICT).toHaveProperty("id");
    expect(DICT).toHaveProperty("en");
  });

  const topLevelKeys = [
    "nav",
    "hero",
    "about",
    "skills",
    "experience",
    "projects",
    "github",
    "eduCert",
    "footer",
    "contactModal",
    "a11y",
  ];

  topLevelKeys.forEach((key) => {
    it(`both languages have '${key}' section`, () => {
      expect(DICT.id).toHaveProperty(key);
      expect(DICT.en).toHaveProperty(key);
    });
  });

  it("nav section has all required keys in both languages", () => {
    const navKeys = ["about", "skills", "experience", "projects", "contact"];
    navKeys.forEach((key) => {
      expect(DICT.id.nav).toHaveProperty(key);
      expect(DICT.en.nav).toHaveProperty(key);
    });
  });

  it("hero section has all required keys in both languages", () => {
    const heroKeys = ["available", "greeting", "role", "viewExp", "downloadCV", "linkedin"];
    heroKeys.forEach((key) => {
      expect(DICT.id.hero).toHaveProperty(key);
      expect(DICT.en.hero).toHaveProperty(key);
    });
  });

  it("a11y section has all required accessibility keys in both languages", () => {
    const a11yKeys = [
      "home",
      "githubProfile",
      "sendEmail",
      "closeModal",
      "previousImage",
      "nextImage",
    ];
    a11yKeys.forEach((key) => {
      expect(DICT.id.a11y).toHaveProperty(key);
      expect(DICT.en.a11y).toHaveProperty(key);
    });
  });

  describe("agentic frontier keys", () => {
    const shape = (v: unknown): unknown => {
      if (typeof v === "string") return "string";
      if (Array.isArray(v)) return v.map(shape);
      if (typeof v === "object" && v !== null) {
        return Object.fromEntries(
          Object.entries(v)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, val]) => [k, shape(val)]),
        );
      }
      return typeof v;
    };

    it("id and en have identical recursive shapes (arrays equal length)", () => {
      expect(shape(DICT.en)).toEqual(shape(DICT.id));
    });

    it("has all new top-level sections", () => {
      for (const key of ["sections", "nav2", "hero2", "boot", "operator2", "arsenal2"]) {
        expect(DICT.id).toHaveProperty(key);
        expect(DICT.en).toHaveProperty(key);
      }
      for (const key of ["missions2", "archives2", "records2", "connect2"]) {
        expect(DICT.id).toHaveProperty(key);
        expect(DICT.en).toHaveProperty(key);
      }
    });

    it("has the exact tagline in both languages", () => {
      const tagline = "I DON'T JUST WRITE CODE. I ORCHESTRATE INTELLIGENCE.";
      expect(DICT.id.hero2.tagline).toBe(tagline);
      expect(DICT.en.hero2.tagline).toBe(tagline);
    });

    it("has section codes and titles", () => {
      const ids = ["hero", "operator", "arsenal", "missions", "archives", "records", "connect"];
      const enTitles = [
        "Mission Control",
        "Operator Profile",
        "Engineering Arsenal",
        "Career Missions",
        "Mission Archives",
        "Performance Records",
        "Establish Connection",
      ] as const;
      ids.forEach((id, i) => {
        const code = `0${i + 1}`;
        for (const lang of [DICT.id, DICT.en]) {
          const s = lang.sections[id as keyof typeof lang.sections];
          expect(s.code).toBe(code);
          expect(s.title.length).toBeGreaterThan(0);
          expect(s.subtitle.length).toBeGreaterThan(0);
        }
        expect(DICT.en.sections[id as keyof typeof DICT.en.sections].title).toBe(enTitles[i]);
      });
    });

    it("has status and boot arrays and arsenal categories", () => {
      expect(DICT.id.hero2.status.length).toBeGreaterThan(0);
      expect(DICT.id.boot.lines.length).toBeGreaterThan(0);
      for (const lang of [DICT.id, DICT.en]) {
        expect(Object.keys(lang.arsenal2.categories).sort()).toEqual(
          ["backend", "frontend", "infra", "quality", "tools"].sort(),
        );
        expect(Object.keys(lang.connect2)).toEqual(
          expect.arrayContaining(["headline", "body", "email", "copy", "copied"]),
        );
        expect(Object.keys(lang.a11y)).toEqual(
          expect.arrayContaining([
            "skipToContent",
            "toggleTheme",
            "toggleLang",
            "openMenu",
            "closeMenu",
          ]),
        );
      }
    });
  });

  it("all string values are non-empty", () => {
    const checkStrings = (obj: unknown, path: string) => {
      if (typeof obj === "string") {
        expect(obj.length, `${path} should not be empty`).toBeGreaterThan(0);
      } else if (typeof obj === "object" && obj !== null) {
        for (const [key, val] of Object.entries(obj)) {
          checkStrings(val, `${path}.${key}`);
        }
      }
    };
    checkStrings(DICT.id, "DICT.id");
    checkStrings(DICT.en, "DICT.en");
  });
});
