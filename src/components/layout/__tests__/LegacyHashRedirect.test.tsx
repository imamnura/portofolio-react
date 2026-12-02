import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import { LegacyHashRedirect } from "../LegacyHashRedirect";

describe("LegacyHashRedirect", () => {
  let scrollSpy: Mock<(arg?: boolean | ScrollIntoViewOptions) => void>;

  beforeEach(() => {
    document.body.innerHTML = '<section id="archives"></section>';
    scrollSpy = vi.fn<(arg?: boolean | ScrollIntoViewOptions) => void>();
    (document.getElementById("archives") as HTMLElement).scrollIntoView = scrollSpy;
  });
  afterEach(() => {
    window.location.hash = "";
  });

  it("rewrites a legacy hash and scrolls to the section", () => {
    window.location.hash = "#/projects";
    render(<LegacyHashRedirect />);
    expect(window.location.hash).toBe("#archives");
    expect(scrollSpy).toHaveBeenCalledTimes(1);
  });

  it("reacts to hashchange", () => {
    render(<LegacyHashRedirect />);
    expect(scrollSpy).not.toHaveBeenCalled();
    act(() => {
      window.location.hash = "#/projects";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(window.location.hash).toBe("#archives");
    expect(scrollSpy).toHaveBeenCalledTimes(1);
  });

  it("ignores unknown hashes", () => {
    window.location.hash = "#/nope";
    render(<LegacyHashRedirect />);
    expect(window.location.hash).toBe("#/nope");
    expect(scrollSpy).not.toHaveBeenCalled();
  });
});
