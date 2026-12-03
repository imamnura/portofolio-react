import { act, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useOffscreenPause } from "../useOffscreenPause";
import { scrollProgress, useScrollProgress } from "../useScrollProgress";

type IOCallback = (entries: Array<{ isIntersecting: boolean; target: Element }>) => void;

function installIO() {
  const observers: Array<{ cb: IOCallback; disconnect: ReturnType<typeof vi.fn> }> = [];
  class IO {
    cb: IOCallback;
    disconnect = vi.fn();
    constructor(cb: IOCallback) {
      this.cb = cb;
      observers.push(this);
    }
    observe() {}
    unobserve() {}
    takeRecords() {
      return [];
    }
  }
  const original = window.IntersectionObserver;
  window.IntersectionObserver = IO as unknown as typeof IntersectionObserver;
  return { observers, restore: () => (window.IntersectionObserver = original) };
}

function Paused() {
  const ref = useRef<HTMLDivElement>(null);
  useOffscreenPause(ref);
  return <div ref={ref} data-testid="box" />;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useOffscreenPause", () => {
  it("flags the container while it is off screen and clears the flag on unmount", () => {
    const io = installIO();
    try {
      const { getByTestId, unmount } = render(<Paused />);
      const box = getByTestId("box");
      expect(box).not.toHaveAttribute("data-offscreen");
      act(() => io.observers[0].cb([{ isIntersecting: false, target: box }]));
      expect(box).toHaveAttribute("data-offscreen", "true");
      act(() => io.observers[0].cb([{ isIntersecting: true, target: box }]));
      expect(box).toHaveAttribute("data-offscreen", "false");
      unmount();
      expect(io.observers[0].disconnect).toHaveBeenCalled();
    } finally {
      io.restore();
    }
  });

  it("does nothing without IntersectionObserver", () => {
    const original = window.IntersectionObserver;
    // Simulate a browser without IntersectionObserver (the global is writable, not deletable).
    window.IntersectionObserver = undefined as unknown as typeof IntersectionObserver;
    try {
      const { getByTestId } = render(<Paused />);
      expect(getByTestId("box")).not.toHaveAttribute("data-offscreen");
    } finally {
      window.IntersectionObserver = original;
    }
  });
});

describe("scrollProgress", () => {
  it("is 0 before the start line, 1 past the end line and linear between", () => {
    // Viewport 1000: starts when the top reaches 800, ends when the bottom reaches 600.
    const at = (top: number) => scrollProgress({ top, height: 1000 }, 1000, 0.8, 0.6);
    expect(at(900)).toBe(0);
    expect(at(800)).toBe(0);
    expect(at(-400)).toBe(1);
    expect(at(-1000)).toBe(1);
    expect(at(200)).toBeCloseTo(600 / 1200);
  });
});

function Progress({ onProgress }: { onProgress: (p: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, onProgress);
  return <div ref={ref} data-testid="track" />;
}

function PageProgress({ onProgress }: { onProgress: (p: number) => void }) {
  useScrollProgress(null, onProgress);
  return null;
}

describe("useScrollProgress", () => {
  it("reports the element's progress on mount and after each scroll (one frame per burst)", () => {
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
      top: 200,
      height: 1000,
    } as DOMRect);
    const onProgress = vi.fn();
    const { unmount } = render(<Progress onProgress={onProgress} />);
    expect(onProgress).toHaveBeenLastCalledWith(expect.any(Number));
    const calls = onProgress.mock.calls.length;
    window.dispatchEvent(new Event("scroll"));
    expect(onProgress.mock.calls.length).toBe(calls + 1);
    unmount();
    window.dispatchEvent(new Event("scroll"));
    expect(onProgress.mock.calls.length).toBe(calls + 1);
    expect(raf).toHaveBeenCalled();
  });

  it("reports the page's scroll progress without a target", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 3000,
    });
    window.innerHeight = 1000;
    window.scrollY = 500;
    const onProgress = vi.fn();
    render(<PageProgress onProgress={onProgress} />);
    expect(onProgress).toHaveBeenLastCalledWith(0.25);
    window.scrollY = 0;
  });
});
