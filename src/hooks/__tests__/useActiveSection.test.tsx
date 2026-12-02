import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useActiveSection } from "../useActiveSection";

let callback: IntersectionObserverCallback = () => {};
const original = window.IntersectionObserver;
let frames = new Map<number, FrameRequestCallback>();
let nextFrame = 1;

/** Let the MutationObserver deliver its records (microtask), then run the scheduled frames. */
async function flushMutationsAndFrames() {
  await act(async () => {
    await Promise.resolve();
  });
  act(() => {
    const pending = [...frames.values()];
    frames.clear();
    for (const cb of pending) cb(0);
  });
}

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
  frames = new Map();
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    const id = nextFrame++;
    frames.set(id, cb);
    return id;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
    frames.delete(id);
  });
  for (const id of ["operator", "missions"]) {
    const el = document.createElement("section");
    el.id = id;
    document.body.appendChild(el);
  }
});

afterEach(() => {
  window.IntersectionObserver = original;
  vi.restoreAllMocks();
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
    document.body.appendChild(late);
    await flushMutationsAndFrames();
    expect(observed.map((el) => el.id)).toEqual(["operator", "missions", "archives"]);

    act(() =>
      callback(
        [{ isIntersecting: true, target: late } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    );
    expect(result.current).toBe("archives");
  });

  it("re-syncs at most once per animation frame however many DOM mutations arrive", async () => {
    const observed: string[] = [];
    class CountingIO {
      observe(el: Element) {
        observed.push(el.id);
      }
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }
    window.IntersectionObserver = CountingIO as unknown as typeof IntersectionObserver;
    const query = vi.spyOn(document, "getElementById");
    renderHook(() => useActiveSection(["operator", "missions", "archives"]));
    query.mockClear();

    // A burst of mutations (e.g. a lazy chunk rendering many nodes) in one tick.
    await act(async () => {
      for (let i = 0; i < 20; i++) document.body.appendChild(document.createElement("div"));
      const late = document.createElement("section");
      late.id = "archives";
      document.body.appendChild(late);
      await Promise.resolve();
    });
    // Nothing synced yet: the work waits for the frame, and only one frame is queued.
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(1);
    expect(query).not.toHaveBeenCalled();
    expect(observed).toEqual(["operator", "missions"]);

    await flushMutationsAndFrames();
    expect(observed).toEqual(["operator", "missions", "archives"]);
    // One sync = one lookup per tracked id.
    expect(query).toHaveBeenCalledTimes(3);
  });

  it("cancels a pending frame on unmount, so no sync runs afterwards", async () => {
    const observe = vi.fn();
    class LateIO {
      observe = observe;
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }
    window.IntersectionObserver = LateIO as unknown as typeof IntersectionObserver;
    const { unmount } = renderHook(() => useActiveSection(["operator", "archives"]));
    observe.mockClear();
    await act(async () => {
      const late = document.createElement("section");
      late.id = "archives";
      document.body.appendChild(late);
      await Promise.resolve();
    });
    expect(frames.size).toBe(1);
    unmount();
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
    expect(frames.size).toBe(0);
    await flushMutationsAndFrames();
    expect(observe).not.toHaveBeenCalled();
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
