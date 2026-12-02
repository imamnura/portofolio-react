import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useActiveSection } from "../useActiveSection";

let callback: IntersectionObserverCallback = () => {};
const original = window.IntersectionObserver;

beforeEach(() => {
  class MockIO {
    constructor(cb: IntersectionObserverCallback) {
      callback = cb;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  window.IntersectionObserver = MockIO as unknown as typeof IntersectionObserver;
  for (const id of ["operator", "missions"]) {
    const el = document.createElement("section");
    el.id = id;
    document.body.appendChild(el);
  }
});

afterEach(() => {
  window.IntersectionObserver = original;
  document.body.innerHTML = "";
});

describe("useActiveSection", () => {
  it("returns the intersecting section id", () => {
    const { result } = renderHook(() => useActiveSection(["operator", "missions"]));
    expect(result.current).toBeNull();
    const target = document.getElementById("missions") as Element;
    act(() =>
      callback(
        [{ isIntersecting: true, target } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    );
    expect(result.current).toBe("missions");
  });
});
