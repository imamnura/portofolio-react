/// <reference types="node" />
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/index.css", "utf8").toLowerCase();

describe("design tokens", () => {
  it.each(["#f4f0e7", "#e9e5da", "#17191b", "#25292c", "#ff6038", "#b6ff6a", "#92938e"])(
    "contains palette hex %s",
    (hex) => {
      expect(css).toContain(hex);
    },
  );

  it("defines a theme-independent --charcoal token exposed as a Tailwind colour", () => {
    expect(css).toMatch(/--charcoal:\s*#17191b/);
    expect(css).toContain("--color-charcoal: var(--charcoal)");
    // ::selection paints through the token, not a raw hex.
    expect(css).toMatch(/::selection\s*\{[^}]*color:\s*var\(--charcoal\)/);
  });

  it("uses no raw charcoal hex as a Tailwind arbitrary value in components", () => {
    const files = readdirSync("src/components", { recursive: true, encoding: "utf8" }).filter(
      (f) => /\.tsx$/.test(f) && !f.includes("__tests__"),
    );
    for (const f of files) {
      const src = readFileSync(`src/components/${f}`, "utf8").toLowerCase();
      expect(src, f).not.toMatch(/\[#17191b\]/);
    }
  });

  it("defines :root and .dark blocks", () => {
    expect(css).toMatch(/:root\s*\{/);
    expect(css).toMatch(/\.dark\s*\{/);
  });

  it("paints dark tokens from the OS preference before JS runs, unless .light overrides it", () => {
    const block = css.match(
      /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root:not\(\.light\)\s*\{([^}]*)\}/,
    );
    expect(block).not.toBeNull();
    const body = block?.[1] ?? "";
    // Same values as the .dark block, so first paint and the hydrated theme match.
    for (const decl of [
      "--surface: #17191b",
      "--surface-2: #25292c",
      "--ink: #f4f0e7",
      "--ink-soft: #e9e5da",
      "--focus: #ff6038",
      "color-scheme: dark",
    ]) {
      expect(body).toContain(decl);
    }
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
    const dark = block(/\n\.dark\s*\{([^}]*)\}/);
    const resolve = (body: string, name: string, base = light) =>
      token(body, name, token(base, name));

    it("both focus rules paint with the --focus token", () => {
      const rules = css.match(/outline:\s*3px solid var\(--[a-z-]+\)/g) ?? [];
      expect(rules.length).toBeGreaterThanOrEqual(2);
      for (const rule of rules) expect(rule).toContain("var(--focus)");
    });

    it.each([
      ["light", light],
      ["dark", dark],
    ])("%s: --focus has >= 3:1 against --surface and --surface-2", (_theme, body) => {
      const focus = resolve(body, "--focus");
      expect(focus).toMatch(/^#[0-9a-f]{6}$/);
      expect(contrast(focus, resolve(body, "--surface"))).toBeGreaterThanOrEqual(3);
      expect(contrast(focus, resolve(body, "--surface-2"))).toBeGreaterThanOrEqual(3);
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
  ] as const)("%s=%s states the Frontend Engineer positioning and the tagline", (attr, key) => {
    const content = metaContent(attr, key);
    expect(content).toContain("Frontend Engineer");
    expect(content.toLowerCase()).toContain("i orchestrate intelligence");
  });

  it("has a theme-color per color scheme matching the surface tokens", () => {
    expect(head).toMatch(
      /<meta\s+name="theme-color"\s+media="\(prefers-color-scheme: light\)"\s+content="#F4F0E7"\s*\/>/,
    );
    expect(head).toMatch(
      /<meta\s+name="theme-color"\s+media="\(prefers-color-scheme: dark\)"\s+content="#17191B"\s*\/>/,
    );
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
