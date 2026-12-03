/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/index.css", "utf8").toLowerCase();

/** Neo-brutalism palette (light only: warm white / ink, one yellow accent, lavender signal). */
const PALETTE = {
  surface: "#fafaf7",
  surface2: "#f0efe8",
  ink: "#111111",
  accent: "#ffd23f",
  signal: "#a78bfa",
  muted: "#6b6b66",
};

const componentSources = () =>
  readdirSync("src/components", { recursive: true, encoding: "utf8" })
    .filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__"))
    .map((f) => [f, readFileSync(`src/components/${f}`, "utf8").toLowerCase()] as const);

describe("design tokens", () => {
  it.each(Object.values(PALETTE))("contains palette hex %s", (hex) => {
    expect(css).toContain(hex);
  });

  it("carries no trace of the retired orange / lime / ivory palette", () => {
    const retired = [
      "#ff6038",
      "#b6ff6a",
      "#f4f0e7",
      "#e9e5da",
      "#17191b",
      "#25292c",
      "#92938e",
      "#0b1220",
      "#162033",
      "#2b55f5",
      "#6f8cff",
      "#35d4ff",
      "#f3f6fc",
      "#e4eaf6",
    ];
    for (const hex of retired) expect(css).not.toContain(hex);
    for (const [f, src] of componentSources()) {
      for (const hex of retired) expect(src, `${f} ${hex}`).not.toContain(hex);
    }
  });

  it("defines a theme-independent --charcoal (black) token exposed as a Tailwind colour", () => {
    expect(css).toMatch(/--charcoal:\s*#111111/);
    expect(css).toContain("--color-charcoal: var(--charcoal)");
  });

  it("paints text on accent fills through --on-accent, also for ::selection", () => {
    expect(css).toContain("--color-on-accent: var(--on-accent)");
    expect(css).toMatch(/::selection\s*\{[^}]*background:\s*var\(--accent\)/);
    expect(css).toMatch(/::selection\s*\{[^}]*color:\s*var\(--on-accent\)/);
  });

  it("uses no raw palette hex as a Tailwind arbitrary value in components", () => {
    for (const [f, src] of componentSources()) {
      for (const hex of Object.values(PALETTE)) expect(src, f).not.toContain(`[${hex}]`);
    }
  });

  it("defines a :root block and no dark theme", () => {
    expect(css).toMatch(/:root\s*\{/);
    expect(css).not.toMatch(/\.dark\s*\{/);
    expect(css).not.toContain("prefers-color-scheme");
  });

  describe("focus ring contrast (WCAG 1.4.11, >= 3:1 against the surfaces it sits on)", () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: string, b: string) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    const block = (selector: RegExp) => css.match(selector)?.[1] ?? "";
    const token = (body: string, name: string, fallback = "") =>
      body.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`))?.[1] ?? fallback;
    const light = block(/:root\s*\{([^}]*)\}/);
    const _dark = block(/\n\.dark\s*\{([^}]*)\}/);
    const resolve = (body: string, name: string, base = light) =>
      token(body, name, token(base, name));

    it("both focus rules paint with the --focus token", () => {
      const rules = css.match(/outline:\s*3px solid var\(--[a-z-]+\)/g) ?? [];
      expect(rules.length).toBeGreaterThanOrEqual(2);
      for (const rule of rules) expect(rule).toContain("var(--focus)");
    });

    it.each([["light", light]])(
      "%s: --focus has >= 3:1 against --surface and --surface-2",
      (_theme, body) => {
        const focus = resolve(body, "--focus");
        expect(focus).toMatch(/^#[0-9a-f]{6}$/);
        expect(contrast(focus, resolve(body, "--surface"))).toBeGreaterThanOrEqual(3);
        expect(contrast(focus, resolve(body, "--surface-2"))).toBeGreaterThanOrEqual(3);
      },
    );

    // Text pairs the components rely on (WCAG 1.4.3, 4.5:1 for normal text).
    it.each([["light", light]])("%s: text pairs reach 4.5:1", (_theme, body) => {
      const v = (name: string) => resolve(body, name);
      const pairs: [string, string][] = [
        ["--ink", "--surface"],
        ["--ink", "--surface-2"],
        ["--ink-soft", "--surface"],
        ["--ink-soft", "--surface-2"],
        ["--surface", "--ink"],
        ["--on-accent", "--accent"],
      ];
      for (const [fg, bg] of pairs) {
        expect(contrast(v(fg), v(bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
      // Navy text on the cyan signal fill (contact success tile).
      expect(contrast(v("--charcoal"), v("--signal"))).toBeGreaterThanOrEqual(4.5);
    });
  });

  it.each(["--surface", "--surface-2", "--accent", "--signal", "--muted", "--line"])(
    "defines %s",
    (token) => {
      expect(css).toContain(`${token}:`);
    },
  );
});

describe("index.html head", () => {
  const html = readFileSync("index.html", "utf8");
  const head = html.slice(html.indexOf("<head>") + 6, html.indexOf("</head>"));

  it("has a meta description with non-empty content", () => {
    expect(head).toMatch(/<meta\s+name="description"\s+content="[^"]+"\s*\/>/);
  });

  const metaContent = (attr: "name" | "property", key: string) =>
    head.match(new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]+)"`))?.[1] ?? "";

  it.each([
    ["name", "description"],
    ["property", "og:description"],
    ["name", "twitter:description"],
  ] as const)("%s=%s states the Frontend Engineer positioning", (attr, key) => {
    const content = metaContent(attr, key);
    expect(content).toContain("Frontend Engineer");
  });

  it("has a single light theme-color matching the surface token", () => {
    expect(head).toMatch(/<meta\s+name="theme-color"\s+content="#FAFAF7"\s*\/>/);
    expect(head).not.toContain("prefers-color-scheme");
  });

  it.each(["bricolage-grotesque", "space-grotesk", "jetbrains-mono"])(
    "preloads the latin %s font (avoids the swap layout shift in the hero)",
    (font) => {
      const re = new RegExp(
        `<link\\s+rel="preload"\\s+href="/node_modules/@fontsource-variable/${font}/files/${font}-latin-wght-normal\\.woff2"\\s+as="font"\\s+type="font/woff2"\\s+crossorigin\\s*/>`,
      );
      expect(head).toMatch(re);
    },
  );

  it("has no stray text nodes directly inside <head>", () => {
    const stripped = head.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]*>/g, "");
    const noTitle = stripped.replace(/Imam Nur Arifin — Portfolio/, "");
    expect(noTitle.trim()).toBe("");
  });
});
