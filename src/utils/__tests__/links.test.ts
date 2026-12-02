import { describe, expect, it } from "vitest";
import { DATA } from "../../constants";
import { isLiveUrl } from "../links";

describe("isLiveUrl", () => {
  it("accepts absolute http(s) URLs", () => {
    expect(isLiveUrl("https://stanbrain.com")).toBe(true);
    expect(isLiveUrl("http://example.com/path")).toBe(true);
    expect(isLiveUrl("HTTPS://EXAMPLE.COM")).toBe(true);
  });

  it("rejects placeholders, relative, empty and non-http URLs", () => {
    for (const url of [
      "#",
      "",
      "  ",
      "/projects",
      "example.com",
      "javascript:alert(1)",
      "mailto:a@b.c",
    ]) {
      expect(isLiveUrl(url)).toBe(false);
    }
  });

  it("splits the real project data into live and placeholder demos", () => {
    const live = DATA.projects.filter((p) => isLiveUrl(p.demoUrl)).map((p) => p.title);
    const dead = DATA.projects.filter((p) => p.demoUrl === "#");
    expect(live.length).toBeGreaterThan(0);
    expect(dead.length).toBeGreaterThan(0);
    for (const p of dead) expect(isLiveUrl(p.demoUrl)).toBe(false);
  });
});
