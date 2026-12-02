/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GITHUB_CHART_COLOR } from "../github";

describe("GITHUB_CHART_COLOR", () => {
  it("is the --accent token as a bare hex (ghchart.rshah.org takes no '#')", () => {
    const css = readFileSync("src/index.css", "utf8");
    const accent = css.match(/--accent:\s*#([0-9a-f]{6})/i)?.[1];
    expect(GITHUB_CHART_COLOR).toMatch(/^[0-9A-F]{6}$/);
    expect(GITHUB_CHART_COLOR.toLowerCase()).toBe(accent?.toLowerCase());
  });
});
