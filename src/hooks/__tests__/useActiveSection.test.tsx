import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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

  it("clears the highlight when the active section leaves the band (e.g. hero/connect, or a jump)", () => {
    const { result } = renderHook(() => useActiveSection(["operator", "missions"]));
    const operator = document.getElementById("operator") as Element;
    const missions = document.getElementById("missions") as Element;
    const fire = (target: Element, isIntersecting: boolean) =>
      act(() =>
        callback(
          [{ isIntersecting, target } as unknown as IntersectionObserverEntry],
          {} as IntersectionObserver,
        ),
      );
    fire(missions, true);
    expect(result.current).toBe("missions");
    // An unrelated section leaving does not clear it.
    fire(operator, false);
    expect(result.current).toBe("missions");
    fire(missions, false);
    expect(result.current).toBeNull();
  });

  it("observes sections that mount after the hook (lazy-loaded sections)", async () => {
    const observed: Element[] = [];
    class TrackingIO {
      constructor(cb: IntersectionObserverCallback) {
        callback = cb;
      }
      observe(el: Element) {
        observed.push(el);
      }
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }
    window.IntersectionObserver = TrackingIO as unknown as typeof IntersectionObserver;
    const { result } = renderHook(() => useActiveSection(["operator", "missions", "archives"]));
    expect(observed.map((el) => el.id)).toEqual(["operator", "missions"]);

    const late = document.createElement("section");
    late.id = "archives";
    await act(async () => {
      document.body.appendChild(late);
      // MutationObserver callbacks run as microtasks.
      await Promise.resolve();
    });
    expect(observed.map((el) => el.id)).toEqual(["operator", "missions", "archives"]);

    act(() =>
      callback(
        [{ isIntersecting: true, target: late } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    );
    expect(result.current).toBe("archives");
  });

  it("disconnects both observers on unmount", () => {
    const disconnect = vi.fn();
    class DisconnectIO {
      observe() {}
      unobserve() {}
      disconnect = disconnect;
      takeRecords() {
        return [];
      }
    }
    window.IntersectionObserver = DisconnectIO as unknown as typeof IntersectionObserver;
    const moDisconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
    const { unmount } = renderHook(() => useActiveSection(["operator"]));
    unmount();
    expect(disconnect).toHaveBeenCalled();
    expect(moDisconnect).toHaveBeenCalled();
    moDisconnect.mockRestore();
  });
});
