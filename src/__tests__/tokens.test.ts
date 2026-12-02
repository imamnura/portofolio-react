/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/index.css", "utf8").toLowerCase();

describe("design tokens", () => {
  it.each(["#f4f0e7", "#e9e5da", "#17191b", "#25292c", "#ff6038", "#b6ff6a", "#92938e"])(
    "contains palette hex %s",
    (hex) => {
      expect(css).toContain(hex);
    },
  );

  it("defines :root and .dark blocks", () => {
    expect(css).toMatch(/:root\s*\{/);
    expect(css).toMatch(/\.dark\s*\{/);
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

  it("has no stray text nodes directly inside <head>", () => {
    const stripped = head.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]*>/g, "");
    const noTitle = stripped.replace(/Imam Nur Arifin — Portfolio/, "");
    expect(noTitle.trim()).toBe("");
  });
});
